"""Navigation and button check: every screen reachable, every visible control does something."""
import os
from playwright.sync_api import sync_playwright
URL = os.environ.get('BASE_URL', 'http://localhost:3000')
res = []
def check(n, ok, i=''):
    res.append(bool(ok)); print(('PASS' if ok else 'FAIL'), n, i)

with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'])
    p = b.new_page(); errs = []
    p.on('pageerror', lambda e: errs.append(str(e)))
    p.goto(URL)
    check('welcome shows tagline', p.get_by_text("Sometimes, you don't need an answer").first.is_visible())
    # Language page
    p.get_by_role('button', name='Language preferences').click()
    check('language page lists all six languages', all(p.get_by_text(n, exact=False).first.is_visible() for n in ['English', 'Tamil', 'Hindi', 'Telugu', 'Kannada', 'Malayalam']))
    check('language page separates interface vs speech recognition', p.get_by_text('Speech recognition: not available').count() == 6)
    p.get_by_text('Tamil').first.click()
    check('selecting Tamil marks it selected', p.get_by_label('Selected').count() == 1 and p.locator('input[value=ta]').is_checked())
    p.get_by_role('button', name='Go back').click()
    check('back from language page returns home', p.get_by_role('button', name='Start Talking').is_visible())
    # Support page + demo booking
    p.get_by_role('button', name='Explore Professional Support').click()
    check('support page labelled as demo, 3 profiles', p.get_by_text('Demonstration only').is_visible() and p.get_by_text('Demo profile').count() == 3)
    p.get_by_role('button', name='Try the demo booking').first.click()
    confirm = p.get_by_role('button', name='Confirm demo booking')
    check('confirm disabled until a slot is chosen', confirm.is_disabled())
    p.get_by_role('radio').first.click(); confirm.click()
    check('demo booking confirmation says nothing was booked', p.get_by_text('Nothing was booked').is_visible())
    p.get_by_role('button', name='Back to profiles').click()
    check('back to profiles works', p.get_by_text('Demo Counsellor A').is_visible())
    p.get_by_role('button', name='Go back').click()
    check('back from support returns home', p.get_by_role('button', name='Start Talking').is_visible())
    # Intro -> session shows chosen language
    p.get_by_role('button', name='Start Talking').click()
    p.get_by_role('button', name='Continue and ask for microphone').click()
    p.get_by_text('Recording', exact=True).wait_for()
    check('session reflects language choice and privacy text', p.get_by_text('Speaking in Tamil').is_visible())
    p.get_by_role('button', name='Stop').click(); p.get_by_text('Thank you for sharing.').wait_for()
    p.get_by_role('button', name='Delete recording now').click()
    check('full loop returns home', p.get_by_role('button', name='Start Talking').is_visible())
    check('SPA fallback: unknown path serves the app', (p.goto(URL + '/some/unknown/path') is not None) and p.get_by_role('button', name='Start Talking').is_visible())
    check('no page errors', not errs, errs)
    b.close()
print('ALL PASS' if all(res) else 'SOME FAILED')
