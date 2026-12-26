from pathlib import Path
import urllib.request
import base64
import json
import time

HOSTS = [f"192.168.30.{number}" for number in (201, 202, 206, 208, 215)]
config = json.loads(Path(__file__).with_name("config.json").read_text())
token = base64.b64encode(f"{config['shelly_user']}:{config['shelly_password']}".encode()).decode()


def get(host, path):
    request = urllib.request.Request(f"http://{host}{path}", headers={"Authorization": f"Basic {token}"})
    with urllib.request.urlopen(request, timeout=10) as response:
        return json.load(response)


def check(host):
    get(host, "/ota/check")


def update(host):
    if get(host, "/ota")["has_update"]:
        get(host, "/ota?update=true")
        print(host, "updating")
    else:
        print(host, "up to date")


def on_each(action):
    for host in HOSTS:
        try:
            action(host)
        except Exception as error:
            print(host, error)


on_each(check)
time.sleep(30)
on_each(update)
