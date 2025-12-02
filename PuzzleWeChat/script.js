// Supabase 配置 - 请替换为您自己的项目信息
const SUPABASE_URL = 'https://qgszydgmyikxawflvpsg.supabase.co';
const SUPABASE_KEY = 'sb_publishable_OmFS0lJOF9Z2yp7E9_eqFw_CbzLq81e';
// 创建 Supabase 客户端
// 注意：使用window.supabase.createClient，因为supabase-js库会将createClient挂载到window对象上
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

class PuzzleGame {
    constructor(userInfo) {
        this.userInfo = userInfo;
        this.container = document.getElementById('puzzle-container');
        this.movesElement = document.getElementById('moves');
        this.resetBtn = document.getElementById('reset-btn');
        this.moves = 0;
        this.boardSize = 3;
        this.totalPieces = this.boardSize * this.boardSize;
        this.pieces = [];
        this.emptyIndex = 8; // 初始空白块位置
        
        this.init();
    }
    
    init() {
        console.log('PuzzleGame.init()开始执行...');
        
        console.log('创建拼图块...');
        this.createPieces();
        
        console.log('打乱拼图块...');
        this.shufflePieces();
        
        console.log('渲染拼图板...');
        this.renderBoard();
        
        console.log('附加事件监听器...');
        this.attachEventListeners();
        
        console.log('PuzzleGame.init()执行完成');
    }
    
    createPieces() {
        this.pieces = [];
        for (let i = 0; i < this.totalPieces; i++) {
            const piece = {
                id: i,
                correctPosition: i,
                currentPosition: i
            };
            this.pieces.push(piece);
        }
    }
    
    shufflePieces() {
        // 打乱拼图块，确保有解
        do {
            this.pieces.sort(() => Math.random() - 0.5);
            // 更新currentPosition
            this.pieces.forEach((piece, index) => {
                piece.currentPosition = index;
                if (piece.id === this.totalPieces - 1) {
                    this.emptyIndex = index;
                }
            });
        } while (!this.isSolvable() || this.isSolved());
        
        this.moves = 0;
        this.updateMovesDisplay();
    }
    
    isSolvable() {
        // 计算逆序数，判断拼图是否有解
        let inversions = 0;
        const flatPieces = this.pieces.map(piece => piece.id);
        
        for (let i = 0; i < this.totalPieces; i++) {
            if (flatPieces[i] === this.totalPieces - 1) continue;
            for (let j = i + 1; j < this.totalPieces; j++) {
                if (flatPieces[j] === this.totalPieces - 1) continue;
                if (flatPieces[i] > flatPieces[j]) {
                    inversions++;
                }
            }
        }
        
        // 对于3x3的棋盘，空白块在第3行（索引6-8）
        if (this.boardSize % 2 === 1) {
            return inversions % 2 === 0;
        } else {
            const emptyRow = Math.floor(this.emptyIndex / this.boardSize);
            return (inversions + emptyRow) % 2 === 1;
        }
    }
    
    renderBoard() {
        this.container.innerHTML = '';
        
        // 动态获取拼图容器的实际尺寸
        const containerWidth = this.container.offsetWidth;
        const containerHeight = this.container.offsetHeight;
        
        this.pieces.forEach((piece, index) => {
            const pieceElement = document.createElement('div');
            pieceElement.className = `puzzle-piece ${index === this.emptyIndex ? 'empty' : ''}`;
            pieceElement.dataset.index = index;
            
            if (index !== this.emptyIndex) {
                const row = Math.floor(piece.id / this.boardSize);
                const col = piece.id % this.boardSize;
                
                // 使用容器实际尺寸计算偏移量，确保在不同设备上都能正确显示
                const offsetX = -col * (containerWidth / this.boardSize);
                const offsetY = -row * (containerHeight / this.boardSize);
                
                pieceElement.style.backgroundImage = `url('picture.png')`;
                pieceElement.style.backgroundSize = `${containerWidth}px ${containerHeight}px`;
                pieceElement.style.backgroundPosition = `${offsetX}px ${offsetY}px`;
                pieceElement.addEventListener('click', () => this.handlePieceClick(index));
            }
            
            this.container.appendChild(pieceElement);
        });
    }
    
    handlePieceClick(index) {
        if (this.canMove(index)) {
            this.swapPieces(index, this.emptyIndex);
            this.moves++;
            this.updateMovesDisplay();
            this.renderBoard();
            
            if (this.isSolved()) {
                setTimeout(() => {
                    this.handleGameComplete();
                }, 100);
            }
        }
    }
    
    canMove(index) {
        // 检查点击的块是否与空白块相邻
        const row = Math.floor(index / this.boardSize);
        const col = index % this.boardSize;
        const emptyRow = Math.floor(this.emptyIndex / this.boardSize);
        const emptyCol = this.emptyIndex % this.boardSize;
        
        // 相邻条件：同一行且列相差1，或同一列且行相差1
        return (
            (row === emptyRow && Math.abs(col - emptyCol) === 1) ||
            (col === emptyCol && Math.abs(row - emptyRow) === 1)
        );
    }
    
    swapPieces(index1, index2) {
        // 交换两个块的位置
        const temp = this.pieces[index1];
        this.pieces[index1] = this.pieces[index2];
        this.pieces[index2] = temp;
        
        // 更新currentPosition
        this.pieces[index1].currentPosition = index1;
        this.pieces[index2].currentPosition = index2;
        
        // 更新空白块位置
        this.emptyIndex = index1;
    }
    
    isSolved() {
        // 检查所有块是否都在正确位置
        return this.pieces.every((piece, index) => piece.id === index);
    }
    
    updateMovesDisplay() {
        this.movesElement.textContent = this.moves;
    }
    
    attachEventListeners() {
        this.resetBtn.addEventListener('click', () => {
            this.shufflePieces();
            this.renderBoard();
        });
        
        // 添加窗口大小变化监听，确保在不同设备上都能正确显示拼图
        window.addEventListener('resize', () => {
            this.renderBoard();
        });
    }
    
    handleGameComplete() {
        // 记录游戏数据
        this.recordGameData();
        alert(`恭喜你完成拼图！总共移动了 ${this.moves} 次！`);
    }
    
    async recordGameData() {
        // 获取已有的游戏记录
        const gameRecords = JSON.parse(localStorage.getItem('puzzleGameRecords') || '[]');
        
        // 创建新的游戏记录
        const newRecord = {
            studentId: this.userInfo.studentId,
            name: this.userInfo.name,
            moves: this.moves,
            timestamp: new Date().toISOString()
        };
        
        // 添加到记录列表
        gameRecords.push(newRecord);
        
        // 保存回localStorage
        localStorage.setItem('puzzleGameRecords', JSON.stringify(gameRecords));
        
        console.log('游戏记录已保存到localStorage:', newRecord);
        
        try {
            // 将游戏记录存储到Supabase
            // 根据新表结构，id字段对应学工号
            const { error } = await supabase
                .from('game_records')
                .insert({
                    id: this.userInfo.studentId, // 学工号作为主键
                    name: this.userInfo.name,
                    moves: this.moves.toString() // 转换为字符串，匹配表中text类型
                    // completed_at由数据库自动生成
                });
            
            if (error) {
                console.error('保存游戏记录到Supabase失败:', error);
            } else {
                console.log('游戏记录已成功保存到Supabase');
            }
        } catch (error) {
            console.error('Supabase操作失败:', error);
        }
    }
}

// 登录功能
class LoginManager {
    constructor() {
        this.loginForm = document.getElementById('login-form');
        this.loginContainer = document.getElementById('login-container');
        this.gameContainer = document.getElementById('game-container');
        this.userNameElement = document.getElementById('user-name');
        
        this.init();
    }
    
    init() {
        this.attachEventListeners();
    }
    
    attachEventListeners() {
        this.loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });
    }
    
    async handleLogin() {
        console.log('开始登录...');
        
        const studentId = document.getElementById('student-id').value.trim();
        const name = document.getElementById('name').value.trim();
        
        console.log('输入信息:', { studentId, name });
        
        if (!studentId || !name) {
            alert('请输入完整的学工号和姓名');
            console.log('登录失败: 信息不完整');
            return;
        }
        
        // 保存用户信息到localStorage
        const userInfo = {
            studentId: studentId,
            name: name
        };
        localStorage.setItem('puzzleGameUser', JSON.stringify(userInfo));
        console.log('用户信息已保存到localStorage');
        
        // 使用Promise.race添加超时机制，确保游戏能及时启动
        const supabaseOperation = async () => {
            try {
                console.log('开始Supabase操作...');
                // 注意：根据新表结构，user表的id是uuid自动生成，不再存储student_id
                // 这里我们只需要创建用户，不检查是否已存在
                
                // 创建新用户
                const { error: insertError } = await supabase
                    .from('user')
                    .insert({
                        name: name
                        // id和created_at由数据库自动生成
                    });
                
                console.log('创建用户结果:', { insertError });
                
                if (insertError) {
                    console.error('创建用户失败:', insertError);
                } else {
                    console.log('用户已成功创建到Supabase');
                }
                
                console.log('Supabase操作完成');
            } catch (error) {
                console.error('Supabase操作失败:', error);
            }
        };
        
        // 启动Supabase操作，但不等待其完成，确保游戏能及时启动
        supabaseOperation();
        
        // 立即显示游戏界面，不等待Supabase操作
        console.log('开始显示游戏界面...');
        this.showGameInterface(userInfo);
        console.log('游戏界面显示完成');
    }
    
    showGameInterface(userInfo) {
        console.log('showGameInterface开始执行...');
        
        // 检查元素是否存在
        console.log('元素检查:', {
            loginContainer: this.loginContainer,
            gameContainer: this.gameContainer,
            userNameElement: this.userNameElement
        });
        
        // 隐藏登录界面，显示游戏界面
        console.log('隐藏登录界面');
        this.loginContainer.style.display = 'none';
        console.log('登录界面display:', this.loginContainer.style.display);
        
        console.log('显示游戏界面');
        // 使用更强制的方式设置display属性
        this.gameContainer.style.display = 'block';
        this.gameContainer.style.visibility = 'visible';
        this.gameContainer.style.opacity = '1';
        console.log('游戏界面display:', this.gameContainer.style.display);
        
        // 显示用户信息
        console.log('显示用户信息:', userInfo);
        this.userNameElement.textContent = `欢迎，${userInfo.name} (${userInfo.studentId})`;
        
        // 初始化游戏
        console.log('开始初始化游戏...');
        try {
            new PuzzleGame(userInfo);
            console.log('游戏初始化完成');
        } catch (error) {
            console.error('游戏初始化失败:', error);
        }
    }
}

// Supabase 配置测试功能
async function testSupabaseConfig() {
    console.log('开始测试Supabase配置...');
    
    try {
        // 测试1: 检查Supabase客户端是否创建成功
        if (supabase) {
            console.log('✓ Supabase客户端创建成功');
        } else {
            console.error('✗ Supabase客户端创建失败');
            return false;
        }
        
        // 测试2: 测试连接到Supabase
        const { data: versionData, error: versionError } = await supabase.rpc('version');
        if (versionError) {
            console.error('✗ 连接到Supabase失败:', versionError.message);
            return false;
        } else {
            console.log('✓ 成功连接到Supabase');
        }
        
        // 测试3: 测试访问user表
        const { data: usersData, error: usersError } = await supabase
            .from('user')
            .select('id, name')
            .limit(1);
        
        if (usersError) {
            console.error('✗ 访问user表失败:', usersError.message);
            console.error('  可能原因: 表不存在或权限不足');
        } else {
            console.log('✓ 成功访问user表');
        }
        
        // 测试4: 测试访问game_records表
        const { data: recordsData, error: recordsError } = await supabase
            .from('game_records')
            .select('id, name, moves')
            .limit(1);
        
        if (recordsError) {
            console.error('✗ 访问game_records表失败:', recordsError.message);
            console.error('  可能原因: 表不存在或权限不足');
        } else {
            console.log('✓ 成功访问game_records表');
        }
        
        console.log('\n🎉 Supabase配置测试完成！');
        console.log('请检查以上测试结果，确保所有必要的表都已创建且权限设置正确。');
        return true;
        
    } catch (error) {
        console.error('✗ 测试过程中发生错误:', error.message);
        return false;
    }
}

// 添加测试按钮到登录页面
function addTestButton() {
    const loginForm = document.getElementById('login-form');
    const testButton = document.createElement('button');
    testButton.id = 'test-supabase-btn';
    testButton.textContent = '测试Supabase配置';
    testButton.style.marginTop = '10px';
    testButton.style.width = '100%';
    testButton.style.padding = '12px';
    testButton.style.fontSize = '16px';
    testButton.style.backgroundColor = '#2196F3';
    testButton.style.color = 'white';
    testButton.style.border = 'none';
    testButton.style.borderRadius = '5px';
    testButton.style.cursor = 'pointer';
    testButton.style.transition = 'background-color 0.3s';
    
    testButton.addEventListener('mouseenter', () => {
        testButton.style.backgroundColor = '#1976D2';
    });
    
    testButton.addEventListener('mouseleave', () => {
        testButton.style.backgroundColor = '#2196F3';
    });
    
    // 设置按钮类型为button，避免触发表单提交
    testButton.type = 'button';
    
    testButton.addEventListener('click', async () => {
        testButton.textContent = '测试中...';
        testButton.disabled = true;
        
        await testSupabaseConfig();
        
        testButton.textContent = '测试Supabase配置';
        testButton.disabled = false;
    });
    
    loginForm.appendChild(testButton);
}

// 页面加载完成后初始化登录功能和添加测试按钮
document.addEventListener('DOMContentLoaded', () => {
    new LoginManager();
    addTestButton();
    
    // 自动运行测试（可选）
    // setTimeout(() => {
    //     testSupabaseConfig();
    // }, 1000);
});