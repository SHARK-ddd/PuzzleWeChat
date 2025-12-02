// login.js
const app = getApp();

Page({
  data: {
    studentId: '',
    name: '',
    testButtonText: '测试Supabase配置'
  },

  onLoad() {
    // 页面加载时检查本地存储中是否有用户信息
    const userInfo = wx.getStorageSync('puzzleGameUser');
    if (userInfo) {
      this.setData({
        studentId: userInfo.studentId,
        name: userInfo.name
      });
    }
  },

  onInputChange(e) {
    const { field } = e.currentTarget.dataset;
    const { value } = e.detail;
    this.setData({
      [field]: value
    });
  },

  async handleLogin() {
    console.log('开始登录...');
    
    const { studentId, name } = this.data;
    
    console.log('输入信息:', { studentId, name });
    
    if (!studentId || !name) {
      wx.showToast({
        title: '请输入完整的学工号和姓名',
        icon: 'none'
      });
      console.log('登录失败: 信息不完整');
      return;
    }
    
    // 保存用户信息到本地存储
    const userInfo = {
      studentId: studentId,
      name: name
    };
    wx.setStorageSync('puzzleGameUser', userInfo);
    console.log('用户信息已保存到本地存储');
    
    // 使用Promise.race添加超时机制，确保游戏能及时启动
    const supabaseOperation = async () => {
      try {
        console.log('开始Supabase操作...');
        // 这里我们只需要创建用户，不检查是否已存在
        
        // 创建新用户
        const { error: insertError } = await this.supabase
          .from('user')
          .insert({
            name: name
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
    
    // 立即跳转到游戏页面
    console.log('跳转到游戏页面...');
    wx.navigateTo({
      url: '/pages/game/game',
      success: () => {
        console.log('成功跳转到游戏页面');
      },
      fail: (error) => {
        console.error('跳转到游戏页面失败:', error);
      }
    });
  },

  async testSupabaseConfig() {
    this.setData({
      testButtonText: '测试中...'
    });
    
    try {
      console.log('开始测试Supabase配置...');
      
      // 测试1: 检查Supabase客户端是否创建成功
      if (this.supabase) {
        console.log('✓ Supabase客户端创建成功');
      } else {
        console.error('✗ Supabase客户端创建失败');
        return false;
      }
      
      // 测试2: 测试连接到Supabase
      const { data: versionData, error: versionError } = await this.supabase.rpc('version');
      if (versionError) {
        console.error('✗ 连接到Supabase失败:', versionError.message);
        return false;
      } else {
        console.log('✓ 成功连接到Supabase');
      }
      
      // 测试3: 测试访问user表
      const { data: usersData, error: usersError } = await this.supabase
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
      const { data: recordsData, error: recordsError } = await this.supabase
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
      
      wx.showToast({
        title: '测试完成，请查看控制台',
        icon: 'success'
      });
      
      return true;
      
    } catch (error) {
      console.error('✗ 测试过程中发生错误:', error.message);
      wx.showToast({
        title: '测试失败，请查看控制台',
        icon: 'none'
      });
      return false;
    } finally {
      this.setData({
        testButtonText: '测试Supabase配置'
      });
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