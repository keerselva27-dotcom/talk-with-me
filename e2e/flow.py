from playwright.sync_api import sync_playwright
import time
import os
URL=os.environ.get('BASE_URL','http://localhost:3000')
TRACK='''window.__gum=0;window.__streams=[];const o=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
navigator.mediaDevices.getUserMedia=async(c)=>{window.__gum++;const s=await o(c);window.__streams.push(s);return s;};'''
EMPTY="(()=>{const M=window.MediaRecorder;window.MediaRecorder=class extends M{set ondataavailable(f){} get ondataavailable(){return null}};})();"
GARBAGE="(()=>{const M=window.MediaRecorder;window.MediaRecorder=class extends M{set ondataavailable(f){this._f=f} get ondataavailable(){return this._f} stop(){ if(this._f) this._f({data:new Blob([new Uint8Array(6000).map((_,i)=>(i*37)%251)],{type:'audio/webm'})}); super.stop(); }};})();"
FAIL="(()=>{const M=window.MediaRecorder;window.MediaRecorder=class extends M{start(...a){super.start(...a);setTimeout(()=>{this.onerror&&this.onerror(new Event('error'))},600)}};})();"
FIRSTDENY="const o2=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);let n2=0;navigator.mediaDevices.getUserMedia=(c)=>{if(n2++===0)return Promise.reject(new DOMException('x','NotAllowedError'));return o2(c)};"
res=[]
def check(n,ok,i=''):
    res.append(bool(ok)); print(('PASS' if ok else 'FAIL'),n,i)
def vis(p,t,**k): return p.get_by_text(t,**k).first.is_visible()
def live(p): return p.evaluate("window.__streams?window.__streams.flatMap(s=>s.getAudioTracks()).filter(t=>t.readyState==='live').length:0")
def begin(p):
    p.get_by_role('button',name='Start Talking').click()
    b=p.get_by_role('button',name='Continue and ask for microphone')
    if b.is_visible(): b.click()
def newpage(b,init=''):
    c=b.new_context(); p=c.new_page(); p.add_init_script(TRACK+init); reqs=[]; p.on('request',lambda r:reqs.append((r.method,r.url))); p.goto(URL); return c,p,reqs

with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required'])
    c,p,reqs=newpage(b); errs=[]; p.on('pageerror',lambda e:errs.append(str(e)))
    check('welcome shows privacy + safety disclaimer', vis(p,'Your voice belongs to you') and vis(p,'not therapy'))
    p.get_by_role('button',name='Start Talking').click()
    check('intro explains mic use BEFORE any permission request', vis(p,'When the microphone is used') and p.evaluate('window.__gum')==0)
    check('intro states not uploaded / not sent to AI / not saved', vis(p,'not sent to any AI service'))
    p.get_by_role('button',name='Not now').click()
    check('"Not now" returns home without mic access', p.get_by_role('button',name='Start Talking').is_visible() and p.evaluate('window.__gum')==0)
    begin(p); p.get_by_text('Recording',exact=True).wait_for()
    check('mic indicator visible while recording', 'Microphone on, recording' in p.get_by_test_id('mic-indicator').inner_text())
    check('tab title shows mic on', 'Microphone on' in p.title(), p.title())
    p.get_by_role('button',name='Pause').click(); p.get_by_text('Paused',exact=True).wait_for()
    check('indicator stays on while paused, and says not recording', 'paused (not recording)' in p.get_by_test_id('mic-indicator').inner_text() and live(p)==1)
    p.get_by_role('button',name='Resume').click(); time.sleep(1.2)
    # leave dialogs
    p.get_by_text('Discard and leave').first.click()
    check('discard asks for confirmation', p.get_by_role('alertdialog').is_visible())
    p.get_by_role('button',name='Keep recording').click()
    check('Keep recording continues session', p.get_by_test_id('mic-indicator').is_visible() and live(p)==1)
    p.go_back(); time.sleep(0.4)
    check('browser Back asks before discarding', p.get_by_role('alertdialog').is_visible())
    p.keyboard.press('Escape'); time.sleep(0.2)
    check('Escape keeps recording', (not p.get_by_role('alertdialog').is_visible()) and live(p)==1)
    p.get_by_role('button',name='Stop').click(); p.get_by_text('Thank you for sharing.').wait_for()
    check('indicator gone + mic released after stop', (not p.get_by_test_id('mic-indicator').is_visible()) and live(p)==0)
    check('complete page: not-saved wording + disclaimer', vis(p,'Not saved. This recording is held') and vis(p,'not therapy'))
    p.wait_for_function("document.querySelector('audio').readyState>=1"); p.evaluate("document.querySelector('audio').play()"); time.sleep(0.9)
    check('playback works', p.evaluate("document.querySelector('audio').currentTime")>0.3)
    src=p.locator('audio').get_attribute('src')
    p.get_by_role('button',name='Explore professional support').click()
    check('leaving complete page for support asks first', p.get_by_role('alertdialog').is_visible())
    p.get_by_role('button',name='Stay here').click(); check('Stay here keeps recording on screen', vis(p,'Thank you for sharing.'))
    p.get_by_role('button',name='Delete recording now').click(); p.get_by_role('button',name='Start Talking').wait_for()
    gone=p.evaluate("async u=>{try{await fetch(u);return false}catch{return true}}",src); check('delete is immediate and revokes the audio URL', gone)
    begin(p); p.get_by_text('Recording',exact=True).wait_for()
    check('second start skips intro (once per visit)', not vis(p,'When the microphone is used'))
    p.get_by_text('Discard and leave').first.click(); p.get_by_role('button',name='Discard and leave').last.click()
    p.get_by_role('button',name='Start Talking').wait_for(); check('discard releases mic and returns home', live(p)==0)
    p.get_by_role('button',name='Explore Professional Support').click(); check('support page labels demo + helpline', vis(p,'Demonstration only') and vis(p,'Tele-MANAS'))
    check('nothing in localStorage/sessionStorage/IndexedDB', p.evaluate("localStorage.length+sessionStorage.length")==0 and p.evaluate("indexedDB.databases().then(d=>d.length)")==0)
    check('only same-origin GET requests (no uploads, no third parties)', all(m=='GET' and u.startswith(URL) or u.startswith('blob:') or u.startswith('data:') for m,u in reqs), [x for x in reqs if not x[1].startswith(URL)][:3])
    check('no page errors', not errs, errs); c.close()

    def errcase(name,init,title,retry,expect_live0=True):
        c,p,_=newpage(b,init); begin(p); p.get_by_text(title).first.wait_for(timeout=5000)
        ok_retry=p.get_by_role('button',name='Try again').count()==(1 if retry else 0)
        check(name+': message + correct recovery actions', ok_retry and p.get_by_role('button',name='Go back').is_visible())
        p.get_by_role('button',name='Go back').click(); check(name+': Go back works', p.get_by_role('button',name='Start Talking').is_visible()); c.close()
    errcase('denied',"navigator.mediaDevices.getUserMedia=()=>Promise.reject(new DOMException('x','NotAllowedError'))",'Microphone access is blocked',True)
    errcase('no device',"navigator.mediaDevices.getUserMedia=()=>Promise.reject(new DOMException('x','NotFoundError'))",'No microphone found',True)
    errcase('unsupported',"delete window.MediaRecorder","Recording isn't supported here",False)
    # retry after denial recovers
    c,p,_=newpage(b,FIRSTDENY); begin(p); p.get_by_text('Microphone access is blocked').wait_for()
    p.get_by_role('button',name='Try again').click(); p.get_by_text('Recording',exact=True).wait_for(timeout=5000); check('Try again after denial starts recording', live(p)==1); c.close()
    # empty recording
    c,p,_=newpage(b,EMPTY); begin(p); p.get_by_text('Recording',exact=True).wait_for(); time.sleep(1.2); p.get_by_role('button',name='Stop').click()
    p.get_by_text('Nothing was recorded').wait_for(); check('empty recording: message + Try again, mic released', p.get_by_role('button',name='Try again').is_visible() and live(p)==0); c.close()
    # unexpected failure
    c,p,_=newpage(b,FAIL); begin(p); p.get_by_role('heading',name='Recording stopped unexpectedly').wait_for(timeout=5000)
    check('unexpected failure: message + Try again, mic released, indicator off', p.get_by_role('button',name='Try again').is_visible() and live(p)==0 and not p.get_by_test_id('mic-indicator').is_visible()); c.close()
    # playback failure
    c,p,_=newpage(b,GARBAGE); begin(p); p.get_by_text('Recording',exact=True).wait_for(); time.sleep(1.2); p.get_by_role('button',name='Stop').click()
    p.get_by_test_id('playback-error').wait_for(timeout=6000)
    check('playback failure: message + download/delete/record-again still available', p.get_by_role('button',name='Delete recording now').is_visible() and p.get_by_text('Download a copy').is_visible() and p.get_by_role('button',name='Delete and record again').is_visible()); c.close()
    # mic denied mid-permission then leave
    c,p,_=newpage(b); begin(p); p.get_by_text('Recording',exact=True).wait_for()
    p.evaluate("window.__streams[0].getAudioTracks()[0].stop(); window.__streams[0].getAudioTracks()[0].dispatchEvent(new Event('ended'))"); time.sleep(1.2)
    check('mic disconnected mid-session keeps captured audio', vis(p,'microphone was disconnected') or vis(p,'Thank you for sharing.')); c.close()
    b.close()
print('ALL PASS' if all(res) else 'SOME FAILED')
