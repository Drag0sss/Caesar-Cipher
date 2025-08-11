  const encryptText = (text, shift) => {
    let result = "";

    for (let i = 0; i < text.length; i++) {
      const char = text[i];

      if (char >= "A" && char <= "Z") {
        const first = "A".charCodeAt(0);
        const encryptedChar = String.fromCharCode(
          ((char.charCodeAt(0) - first + shift) % 26) + first
        );
        result += encryptedChar;
      } else if (char >= "a" && char <= "z") {
        const first = "a".charCodeAt(0);
        const encryptedChar = String.fromCharCode(
          ((char.charCodeAt(0) - first + shift) % 26) + first
        );
        result += encryptedChar;
      } else {
        result += char;
      }
    }

    return result;
  };

  const decryptText = (text, shift) => {
    return encryptText(text, 26 - shift);
  };

const text = "thisisalongerencryptedmessageforbreakingthecaesarcipher";
const shift = 7;

const encrypted = encryptText(text, shift);
console.log("Encrypted:", encrypted);

const decrypted = decryptText(encrypted, shift);
console.log("Decrypted:", decrypted);