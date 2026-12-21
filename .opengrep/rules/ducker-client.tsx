// Test cho .opengrep/rules/ducker-client.yaml — `opengrep scan --test .opengrep/rules`.
// File mẫu, không được biên dịch hay chạy.

// ---- ducker-no-hardcoded-api-origin
// ruleid: ducker-no-hardcoded-api-origin
const api = axios.create({ baseURL: "http://localhost:5000" });
// ruleid: ducker-no-hardcoded-api-origin
fetch("https://api.example.com:5000/api/v1/users");
// ok: ducker-no-hardcoded-api-origin
const site = "http://localhost:3000";
// ok: ducker-no-hardcoded-api-origin
const client = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_PREFIX });

// ---- ducker-no-dangerous-html
// ruleid: ducker-no-dangerous-html
export const Unsafe = ({ html }: { html: string }) => <div dangerouslySetInnerHTML={{ __html: html }} />;
// ok: ducker-no-dangerous-html
export const Safe = ({ text }: { text: string }) => <div>{text}</div>;
