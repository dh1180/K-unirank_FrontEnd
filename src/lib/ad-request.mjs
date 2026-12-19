export function requestDisplayAd(ad, queue) {
  if (
    !ad ||
    ad.dataset.requested ||
    ad.dataset.adsbygoogleStatus ||
    ad.getBoundingClientRect().width <= 0
  )
    return false;
  ad.dataset.requested = "true";
  try {
    queue.push({});
    return true;
  } catch {
    return false;
  }
}

// Keep the slot measurable for a late response. CSS releases the parent's
// space only while AdSense has given no fill status.
export function watchDisplayAd(ad, queue) {
  const box = ad.parentElement;
  if (!box) return () => {};
  const request = () => { requestDisplayAd(ad, queue); };
  const observer = new ResizeObserver(request);
  observer.observe(ad);
  request();
  const timer = setTimeout(() => {
    if (!ad.dataset.adStatus) box.dataset.adTimedOut = "true";
  }, 3000);
  return () => {
    clearTimeout(timer);
    observer.disconnect();
    delete box.dataset.adTimedOut;
  };
}
