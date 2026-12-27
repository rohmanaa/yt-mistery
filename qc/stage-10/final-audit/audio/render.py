# Render AudioManager.knock() lewat OfflineAudioContext di Chromium -> WAV. Pakai: render.py FILE_AUDIO_MANAGER OUT.wav
import asyncio, sys, struct, wave
from playwright.async_api import async_playwright
SRC, OUT = sys.argv[1], sys.argv[2]
JS = '''async () => {
  const { AudioManager } = await import('/m.js');
  const rate = 44100, ctx = new OfflineAudioContext(2, rate * 4, rate), a = new AudioManager();
  const len = rate * 2; a.noise = ctx.createBuffer(1, len, rate); const d = a.noise.getChannelData(0);
  let seed = 7; for (let i = 0; i < len; i++) d[i] = ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  a.ctx = ctx; a.on = true; a.knock();
  const b = await ctx.startRendering();
  return [Array.from(b.getChannelData(0)), Array.from(b.getChannelData(1))];
}'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page()
        async def h(route):
            if route.request.url.endswith('/m.js'): await route.fulfill(path=SRC, content_type='text/javascript')
            else: await route.fulfill(body='<html></html>', content_type='text/html')
        await pg.route('http://qc.local/**', h)
        await pg.goto('http://qc.local/')
        l, r = await pg.evaluate(JS)
        w = wave.open(OUT, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(44100)
        w.writeframes(b''.join(struct.pack('<hh', int(max(-1, min(1, x)) * 32767), int(max(-1, min(1, y)) * 32767)) for x, y in zip(l, r))); w.close()
        await b.close()
asyncio.run(main())
