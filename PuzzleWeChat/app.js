// app.js
App({
  globalData: {
    userInfo: null,
    supabaseConfig: {
      url: 'https://qgszydgmyikxawflvpsg.supabase.co',
      key: 'sb_publishable_OmFS0lJOF9Z2yp7E9_eqFw_CbzLq81e'
    }
  },
  onLaunch() {
    // 初始化Supabase客户端
    if (wx.cloud) {
      wx.cloud.init({
        traceUser: true
      })
    }
  }
})