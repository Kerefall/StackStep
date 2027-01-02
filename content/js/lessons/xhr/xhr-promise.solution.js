function request(xhr, url) {
  return new Promise((resolve, reject) => {
    xhr.open('GET', url);
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve(xhr.response);
      else reject(new Error(`HTTP ${xhr.status}`));
    };
    xhr.onerror = () => reject(new Error('Сеть недоступна'));
    xhr.send();
  });
}
