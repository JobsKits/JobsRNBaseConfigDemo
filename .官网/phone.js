// 工程 Web 入口在独立浏览上下文运行。只有路由 ID 和公开的外观设置跨越边界。
(() => {
  'use strict'
  const channel = 'jobs-phone-v1'
  const languages = { 'zh-CN':'zh-Hans', 'zh-TW':'zh-Hant' }
  const target = location.protocol === 'file:' ? '*' : location.origin

  if (document.currentScript.hasAttribute('data-phone')) {
    installBridge()
    return
  }

  const routes = window.jobsDemoRoutes
  const ids = new Set(routes.map(route => route.id))
  window.JobsPhone = {routes, mount}

  function mount(root, {onRoute, lang, dark, slot}) {
    const display = root.closest('.phone-display')
    const frame = document.createElement('iframe')
    frame.className = 'demo-host'
    frame.title = document.querySelector('h1')?.textContent.trim() || 'Jobs'
    // file:// 脚本和同源 IndexedDB、OPFS 要求保留本站来源。外部网络和设备访问另由 CSP、Permissions Policy 限制。
    frame.setAttribute('sandbox','allow-scripts allow-same-origin')
    frame.setAttribute('allow', "camera 'none'; microphone 'none'; geolocation 'none'; clipboard-read 'none'; clipboard-write 'none'; accelerometer 'none'; gyroscope 'none'")
    frame.referrerPolicy = 'no-referrer'
    frame.src = './Phone/app.html?slot=' + encodeURIComponent(slot)
    let current = ''
    let ready = false
    let pending
    let appearance = {lang,dark}

    function send(command, values = {}) {
      frame.contentWindow?.postMessage({channel,command,...values},target)
    }

    function navigate(command,id) {
      if (id && !ids.has(id)) return
      if (ready) send(command,{id})
      else pending = {command,id}
    }

    function receive(event) {
      if (target !== '*' && event.origin !== target) return
      if (event.source !== frame.contentWindow || event.data?.channel !== channel) return
      const {type,id} = event.data
      if (type === 'ready') {
        ready = true
        send('update',appearance)
        if (pending) send(pending.command, {id:pending.id})
        pending = undefined
      } else if (type === 'appearance' && display) {
        // 机内可以独立切换主题，安全区只跟随这部手机实际使用的背景和状态栏。
        const {background,dark} = event.data
        if (typeof dark !== 'boolean' || typeof background !== 'string' || !/^#[a-f0-9]{6}$/i.test(background)) return
        display.style.setProperty('--phone-background',background)
        display.style.setProperty('--phone-foreground',dark ? 'white' : 'black')
      } else if (type === 'route' && (!id || ids.has(id))) {
        // 外部深链接可能在宿主就绪前到达。跳过初始化和过渡期重复的首页通知。
        if (id === current) return
        current = id || ''
        onRoute(current)
      }
    }

    window.addEventListener('message',receive)
    root.replaceChildren(frame)
    return {
      open(id) { navigate('open',id) },
      home() { navigate('open','') },
      back() { navigate('back') },
      update(next) {
        appearance = {lang:next.lang,dark:next.dark}
        if (ready) send('update',appearance)
      },
      destroy() {
        window.removeEventListener('message',receive)
        frame.remove()
      }
    }
  }

  function installBridge() {
    // 不与另一个实例或站点共享草稿、置顶和搜索历史。刷新后恢复演示初始状态。
    for (const key of ['localStorage','sessionStorage']) {
      const items = new Map()
      const store = {
        get length() { return items.size },
        key(index) { return [...items.keys()][index] ?? null },
        getItem(name) { return items.get(String(name)) ?? null },
        setItem(name,value) { items.set(String(name),String(value)) },
        removeItem(name) { items.delete(String(name)) },
        clear() { items.clear() }
      }
      Object.defineProperty(window,key,{value:store})
    }

    // iframe 的 history.back 默认会操作整个标签页的联合历史。
    const stack = []
    const replace = history.replaceState.bind(history)
    history.replaceState = (state,title,url) => {
      replace(state,title,url)
      window.dispatchEvent(new Event('phoneNavigation'))
    }
    history.pushState = (state,title,url) => {
      stack.push({state:history.state,hash:location.hash})
      history.replaceState(state,title,url)
    }
    history.go = (delta) => {
      if (delta >= 0 || !stack.length) return
      const item = stack.splice(Math.max(stack.length+delta,0))[0]
      history.replaceState(item.state,'',item.hash || '#')
      window.dispatchEvent(new PopStateEvent('popstate',{state:item.state}))
    }
    history.back = () => history.go(-1)

    window.phoneAppearance = (background,dark) => {
      if (parent !== window) parent.postMessage({channel,type:'appearance',background,dark},target)
    }
    window.phoneRoute = id => parent.postMessage({channel,type:'route',id},target)
    window.connectPhone = controller => {
      let last = {}
      window.addEventListener('message',event => {
        if (target !== '*' && event.origin !== target) return
        if (event.source !== parent || event.data?.channel !== channel) return
        const {command,id,lang,dark} = event.data
        if (command === 'open' && typeof id === 'string') controller.open(id)
        if (command === 'back') controller.back()
        if (command === 'update') {
          const change = {}
          if (lang !== last.lang) change.language = languages[lang] || lang
          if (dark !== last.dark) change.theme = dark ? 'dark' : 'light'
          if (Object.keys(change).length) controller.update(change)
          last = {lang,dark}
        }
      })
      if (parent !== window) parent.postMessage({channel,type:'ready'},target)
    }
  }
})()
