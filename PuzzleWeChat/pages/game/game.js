// game.js - 华容道玩法实现
const app = getApp();

Page({
  data: {
    userInfo: null,
    moves: 0,
    boardSize: 3,
    totalPieces: 9,
    pieces: [],
    emptyIndex: 8, // 初始空白块位置（右下角）
    containerSize: 0, // 将根据屏幕宽度动态计算
    pieceSize: 0, // 每个拼图块尺寸
    supabase: null
  },

  onLoad() {
    // 页面加载时检查本地存储中是否有用户信息
    const userInfo = wx.getStorageSync('puzzleGameUser');
    if (!userInfo) {
      // 如果没有用户信息，跳转到登录页面
      wx.navigateTo({
        url: '/pages/login/login'
      });
      return;
    }

    // 使用固定容器尺寸，确保拼图不会变形
    const containerSize = 300; // 固定容器大小，确保九宫格比例正确（缩小至原来的75%）
    const pieceSize = containerSize / this.data.boardSize;

    this.setData({
      userInfo: userInfo,
      containerSize: containerSize,
      pieceSize: pieceSize
    });

    // 初始化华容道游戏
    this.initGame();
  },

  initGame() {
    console.log('华容道游戏初始化开始...');
    
    console.log('创建拼图块...');
    this.createPieces();
    
    console.log('打乱拼图块（华容道玩法）...');
    this.shufflePieces();
    
    console.log('渲染拼图板...');
    this.renderBoard();
    
    console.log('华容道游戏初始化完成');
  },

  /**
   * 创建拼图块数组
   * 功能：初始化所有拼图块的数据结构，包括位置、背景偏移等信息
   * 实现华容道拼图的核心数据准备工作
   */
  createPieces() {
    // 初始化拼图块数组，用于存储所有拼图块的数据
    const pieces = [];
    
    // 计算拼图块总数，根据棋盘大小（3x3=9块）
    const totalPieces = this.data.boardSize * this.data.boardSize;
    
    // 获取每个拼图块的尺寸（像素单位）
    const pieceSize = this.data.pieceSize;
    
    // 遍历创建每一个拼图块
    for (let i = 0; i < totalPieces; i++) {
      // 根据索引计算拼图块在棋盘上的行号
      const row = Math.floor(i / this.data.boardSize);
      // 根据索引计算拼图块在棋盘上的列号
      const col = i % this.data.boardSize;
      
      // 精确计算每个拼图块的背景偏移量，确保图片无缝拼接
      // 负号表示背景图需要向左上方偏移才能正确显示对应部分
      // 例如：第1行第1列的拼图块偏移量为(0,0)，显示原图左上角
      // 第2行第3列的拼图块偏移量为(-2*pieceSize, -1*pieceSize)
      const offsetX = -col * pieceSize;
      const offsetY = -row * pieceSize;
      
      // 将拼图块数据添加到数组中
      // 强制只有最后一块设置为isEmpty=true，其余全部isEmpty=false
      pieces.push({
        id: i,                 // 拼图块唯一标识符
        correctPosition: i,    // 拼图块的正确位置索引
        currentPosition: i,    // 拼图块的当前位置索引（初始与正确位置相同）
        offsetX: offsetX,      // 背景图X轴偏移量
        offsetY: offsetY,      // 背景图Y轴偏移量
        isEmpty: i === totalPieces - 1 // 强制只有最后一块设置为空白块
      });
    }
    
    this.setData({
      pieces: pieces
    });
  },

  shufflePieces() {
    // 华容道玩法：通过模拟移动打乱拼图，确保有解
    const pieces = [...this.data.pieces];
    let emptyIndex = this.data.totalPieces - 1; // 强制从最后一块开始
    const moves = 1000; // 执行1000次随机移动来打乱拼图
    
    // 重置拼图到初始状态，确保只有最后一块是空白
    pieces.forEach((piece, index) => {
      piece.currentPosition = index;
      piece.isEmpty = index === this.data.totalPieces - 1; // 强制只有最后一块是空白
    });
    
    // 模拟随机移动来打乱拼图
    for (let i = 0; i < moves; i++) {
      // 获取所有可移动的方块
      const movablePieces = [];
      for (let j = 0; j < pieces.length; j++) {
        if (j !== emptyIndex && this.canMove(j, emptyIndex)) {
          movablePieces.push(j);
        }
      }
      
      // 随机选择一个可移动的方块
      if (movablePieces.length > 0) {
        const randomPieceIndex = movablePieces[Math.floor(Math.random() * movablePieces.length)];
        
        // 交换位置
        [pieces[randomPieceIndex], pieces[emptyIndex]] = [pieces[emptyIndex], pieces[randomPieceIndex]];
        
        // 更新位置
        pieces[randomPieceIndex].currentPosition = randomPieceIndex;
        pieces[emptyIndex].currentPosition = emptyIndex;
        
        // 交换发生后重新计算空白块位置，确保只有一个空白块
        // 先将所有块设置为非空白
        pieces.forEach(piece => piece.isEmpty = false);
        // 然后将emptyIndex位置设置为空白
        pieces[randomPieceIndex].isEmpty = true;
        
        emptyIndex = randomPieceIndex;
      }
    }
    
    // 确保空白块最终位于右下角（索引8）
    const targetEmptyIndex = 8; // 右下角位置
    if (emptyIndex !== targetEmptyIndex && this.canMove(emptyIndex, targetEmptyIndex)) {
      // 交换位置，将空白块移到右下角
      [pieces[emptyIndex], pieces[targetEmptyIndex]] = [pieces[targetEmptyIndex], pieces[emptyIndex]];
      
      // 更新位置
      pieces[emptyIndex].currentPosition = emptyIndex;
      pieces[targetEmptyIndex].currentPosition = targetEmptyIndex;
      
      // 交换发生后重新计算空白块位置，确保只有一个空白块
      pieces.forEach(piece => piece.isEmpty = false);
      pieces[targetEmptyIndex].isEmpty = true;
      
      emptyIndex = targetEmptyIndex;
    }
    
    this.setData({
      pieces: pieces,
      moves: 0,
      emptyIndex: emptyIndex
    });
  },

  isSolvable(pieces, emptyIndex) {
    // 计算逆序数，判断拼图是否有解
    let inversions = 0;
    const flatPieces = pieces.map(piece => piece.id);
    const boardSize = this.data.boardSize;
    const totalPieces = this.data.totalPieces;
    
    for (let i = 0; i < totalPieces; i++) {
      if (flatPieces[i] === totalPieces - 1) continue;
      for (let j = i + 1; j < totalPieces; j++) {
        if (flatPieces[j] === totalPieces - 1) continue;
        if (flatPieces[i] > flatPieces[j]) {
          inversions++;
        }
      }
    }
    
    // 对于3x3的棋盘，空白块在第3行（索引6-8）
    if (boardSize % 2 === 1) {
      return inversions % 2 === 0;
    } else {
      const emptyRow = Math.floor(emptyIndex / boardSize);
      return (inversions + emptyRow) % 2 === 1;
    }
  },

  isSolved(pieces) {
    // 检查所有块是否都在正确位置
    return pieces.every((piece, index) => piece.id === index);
  },

  renderBoard() {
    // 渲染拼图板
    this.setData({
      pieces: this.data.pieces
    });
  },

  handlePieceClick(e) {
    const index = parseInt(e.target.dataset.index);
    
    if (this.canMove(index)) {
      this.swapPieces(index, this.data.emptyIndex);
      const moves = this.data.moves + 1;
      this.setData({
        moves: moves
      });
      
      if (this.isSolved(this.data.pieces)) {
        setTimeout(() => {
          this.handleGameComplete();
        }, 100);
      }
    }
  },

  canMove(index, emptyIndex = this.data.emptyIndex) {
    // 检查点击的块是否与空白块相邻（华容道核心逻辑）
    const row = Math.floor(index / this.data.boardSize);
    const col = index % this.data.boardSize;
    const emptyRow = Math.floor(emptyIndex / this.data.boardSize);
    const emptyCol = emptyIndex % this.data.boardSize;
    
    // 相邻条件：同一行且列相差1，或同一列且行相差1（华容道移动规则）
    return (
      (row === emptyRow && Math.abs(col - emptyCol) === 1) ||
      (col === emptyCol && Math.abs(row - emptyRow) === 1)
    );
  },

  swapPieces(index1, index2) {
    // 交换两个块的位置（华容道移动逻辑）
    const pieces = [...this.data.pieces];
    const temp = pieces[index1];
    pieces[index1] = pieces[index2];
    pieces[index2] = temp;
    
    // 更新位置
    pieces[index1].currentPosition = index1;
    pieces[index2].currentPosition = index2;
    
    // 交换发生后重新计算空白块位置，确保只有一个空白块
    // 先将所有块设置为非空白
    pieces.forEach(piece => piece.isEmpty = false);
    // 然后将空白块设置在index1位置（因为空白块被交换到这里）
    pieces[index1].isEmpty = true;
    
    this.setData({
      pieces: pieces,
      emptyIndex: index1
    });
  },

  resetGame() {
    // 重新开始游戏
    this.shufflePieces();
    this.renderBoard();
  },

  handleGameComplete() {
    // 记录游戏数据
    this.recordGameData();
    wx.showToast({
      title: `恭喜你完成华容道！总共移动了 ${this.data.moves} 次！`,
      icon: 'success',
      duration: 3000
    });
  },

  async recordGameData() {
    // 获取已有的游戏记录
    const gameRecords = JSON.parse(wx.getStorageSync('puzzleGameRecords') || '[]');
    
    // 创建新的游戏记录
    const newRecord = {
      studentId: this.data.userInfo.studentId,
      name: this.data.userInfo.name,
      moves: this.data.moves,
      timestamp: new Date().toISOString()
    };
    
    // 添加到记录列表
    gameRecords.push(newRecord);
    
    // 保存回本地存储
    wx.setStorageSync('puzzleGameRecords', JSON.stringify(gameRecords));
    console.log('游戏记录已保存到本地存储:', newRecord);
    
    try {
      // 将游戏记录存储到Supabase
      const { error } = await this.supabase
        .from('game_records')
        .insert({
          id: this.data.userInfo.studentId, // 学工号作为主键
          name: this.data.userInfo.name,
          moves: this.data.moves.toString() // 转换为字符串，匹配表中text类型
        });
      
      if (error) {
        console.error('保存游戏记录到Supabase失败:', error);
      } else {
        console.log('游戏记录已成功保存到Supabase');
      }
    } catch (error) {
      console.error('Supabase操作失败:', error);
    }
  },

  // 创建Supabase客户端
  get supabase() {
    if (!this._supabase) {
      // 简化的Supabase客户端，直接使用wx.request调用REST API
      this._supabase = {
        from: (table) => {
          return {
            insert: async (data) => {
              const url = `${app.globalData.supabaseConfig.url}/rest/v1/${table}`;
              return new Promise((resolve, reject) => {
                wx.request({
                  url: url,
                  method: 'POST',
                  data: data,
                  header: {
                    'Content-Type': 'application/json',
                    'apikey': app.globalData.supabaseConfig.key,
                    'Authorization': `Bearer ${app.globalData.supabaseConfig.key}`
                  },
                  success: (res) => {
                    resolve({ data: res.data, error: res.statusCode >= 400 ? res.data : null });
                  },
                  fail: (error) => {
                    reject(error);
                  }
                });
              });
            },
            select: async (columns) => {
              const url = `${app.globalData.supabaseConfig.url}/rest/v1/${table}?select=${columns}&limit=1`;
              return new Promise((resolve, reject) => {
                wx.request({
                  url: url,
                  method: 'GET',
                  header: {
                    'apikey': app.globalData.supabaseConfig.key,
                    'Authorization': `Bearer ${app.globalData.supabaseConfig.key}`
                  },
                  success: (res) => {
                    resolve({ data: res.data, error: res.statusCode >= 400 ? res.data : null });
                  },
                  fail: (error) => {
                    reject(error);
                  }
                });
              });
            }
          };
        },
        rpc: async (functionName) => {
          const url = `${app.globalData.supabaseConfig.url}/rest/v1/rpc/${functionName}`;
          return new Promise((resolve, reject) => {
            wx.request({
              url: url,
              method: 'POST',
              header: {
                'apikey': app.globalData.supabaseConfig.key,
                'Authorization': `Bearer ${app.globalData.supabaseConfig.key}`
              },
              success: (res) => {
                resolve({ data: res.data, error: res.statusCode >= 400 ? res.data : null });
              },
              fail: (error) => {
                reject(error);
              }
            });
          });
        }
      };
    }
    return this._supabase;
  }
});