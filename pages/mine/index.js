Page({
  data: { quickLinks: [
    { id: 'order', title: '我的订单', icon: 'order', symbol: '☷' },
    { id: 'address', title: '我的地址', icon: 'address', symbol: '●' },
    { id: 'coupon', title: '我的券包', icon: 'coupon', symbol: '—' },
    { id: 'invite', title: '邀请返现', icon: 'ticket', symbol: '▥' }
  ] },
  onInvite() { wx.showToast({ title: '邀请活动待接入', icon: 'none' }) },
  onReview() { wx.showToast({ title: '评价功能待接入', icon: 'none' }) },
  onBusiness() { wx.showToast({ title: '商务合作待接入', icon: 'none' }) },
  onQuick(e) { wx.showToast({ title: `${e.currentTarget.dataset.title}待接入`, icon: 'none' }) }
})
