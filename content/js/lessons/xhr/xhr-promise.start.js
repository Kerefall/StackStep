function request(xhr, url) {
  xhr.open('GET', url);
  xhr.send();
  return xhr.response;
}
