from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
import threading,json,base64
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(Path(__file__).resolve().parents[1])))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}/"
data={'version':1,'links':[]}
sha='initial'
def api(route):
    global data,sha
    if route.request.method=="OPTIONS":
        route.fulfill(status=204,headers={"access-control-allow-origin":"*","access-control-allow-methods":"GET,PUT,OPTIONS","access-control-allow-headers":"*"})
    elif route.request.method=="GET":
        route.fulfill(json={"encoding":"base64","sha":sha,"content":base64.b64encode(json.dumps(data).encode()).decode()},headers={"access-control-allow-origin":"*"})
    elif route.request.method=="PUT":
        payload=route.request.post_data_json
        assert payload["sha"]==sha
        assert route.request.headers.get("authorization")=="Bearer test-token"
        data=json.loads(base64.b64decode(payload["content"]))
        sha+="x"
        route.fulfill(json={"content":{}},headers={"access-control-allow-origin":"*"})
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path="/usr/bin/chromium",headless=True,args=["--no-sandbox"])
    page=browser.new_page(viewport={"width":1280,"height":850})
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.route("https://api.github.com/**",api)
    page.goto(base)
    page.get_by_text("Nog geen links",exact=True).wait_for()
    page.locator("#newLink").click()
    page.locator("#url").fill("https://www.example.org/example")
    page.locator("#title").fill("Voorbeeldartikel")
    page.locator("#tagInput").fill("Onderwijs, AI")
    page.locator("#description").fill("Een notitie.")
    page.locator("#token").fill("test-token")
    page.locator("#save").click()
    page.get_by_role("link",name="Voorbeeldartikel").wait_for()
    assert data["links"][0]["tags"]==["Onderwijs","AI"]
    page.locator("#search").fill("niet aanwezig")
    page.get_by_text("Geen links gevonden").wait_for()
    page.locator("#search").fill("notitie")
    page.get_by_role("link",name="Voorbeeldartikel").wait_for()
    page.locator("#search").fill("")
    page.locator("#tags button").filter(has_text="Onderwijs").click()
    page.get_by_role("link",name="Voorbeeldartikel").wait_for()
    page.get_by_role("button",name="Bewerken",exact=True).click()
    page.locator("#title").fill("Aangepast")
    page.locator("#save").click()
    page.get_by_role("link",name="Aangepast").wait_for()
    page.get_by_role("button",name="Bewerken",exact=True).click()
    page.once("dialog",lambda d:d.accept())
    page.locator("#delete").click()
    page.get_by_text("Nog geen links",exact=True).wait_for()
    page.goto(base+"?url=https%3A%2F%2Fexample.org&title=Gedeeld&tags=AI")
    page.locator("#dialog").wait_for(state="visible")
    assert page.locator("#title").input_value()=="Gedeeld"
    assert page.locator("#url").input_value()=="https://example.org"
    page.locator("#closeDialog").click()
    page.goto(base+"#toevoegen?url=https%3A%2F%2Fexample.org&title=Bookmarklet")
    page.locator("#dialog").wait_for(state="visible")
    assert page.locator("#title").input_value()=="Bookmarklet"
    page.locator("#closeDialog").click()
    page.set_viewport_size({"width":390,"height":844})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors, errors
    browser.close()
    print("Browsertest: toevoegen, zoeken, tags, bewerken, verwijderen, gedeelde URL, bookmarklet en mobiele weergave geslaagd.")
server.shutdown()
