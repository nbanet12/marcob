/** Serialize tweak state for clipboard / index.html paste. */
export function formatTweaksCapture(values) {
  const json = JSON.stringify(values, null, 2);
  const oneLine = JSON.stringify(values);
  return [
    `// Marcob. Tweaks — ${new Date().toISOString()}`,
    '',
    json,
    '',
    '/* index.html */',
    `window.TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/${oneLine}/*EDITMODE-END*/;`,
  ].join('\n');
}

export async function copyTweaksToClipboard(values) {
  const text = formatTweaksCapture(values);
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return true;
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
  document.body.appendChild(ta);
  ta.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(ta);
  return ok;
}
