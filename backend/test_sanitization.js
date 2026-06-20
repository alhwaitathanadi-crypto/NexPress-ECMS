
const sanitizeString = (str) => {
  return str
    .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, '')
    .replace(/on\w+="[^"]*"/gim, '')
    .replace(/on\w+='[^']*'/gim, '')
    .replace(/javascript:[^"']*/gim, '');
};

const sanitizeObject = (obj) => {
  for (const key in obj) {
    if (typeof obj[key] === 'string') {
      obj[key] = sanitizeString(obj[key]);
    } else if (typeof obj[key] === 'object' && obj[key] !== null) {
      obj[key] = sanitizeObject(obj[key]);
    }
  }
  return obj;
};

const testData = {
  title: "Safe Title",
  content: "Hello <script>alert('xss')</script> world! <div onclick='hack()'>Click me</div> <a href='javascript:void(0)'>Link</a>",
  meta: {
    desc: "Meta <script>evil()</script>"
  }
};

console.log("Before Sanitization:", JSON.stringify(testData, null, 2));
const sanitized = sanitizeObject(testData);
console.log("After Sanitization:", JSON.stringify(sanitized, null, 2));
