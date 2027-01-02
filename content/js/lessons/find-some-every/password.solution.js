const allLongEnough = (passwords) => passwords.every((p) => p.length >= 8);
const firstShort = (passwords) => passwords.find((p) => p.length < 8);
