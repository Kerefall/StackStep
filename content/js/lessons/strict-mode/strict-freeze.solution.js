function rename(user, name) {
  'use strict';
  try {
    user.name = name;
    return true;
  } catch {
    return false;
  }
}
