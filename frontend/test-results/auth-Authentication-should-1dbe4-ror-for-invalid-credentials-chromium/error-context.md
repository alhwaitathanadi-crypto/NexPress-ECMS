# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e5]:
    - generic [ref=e6]:
      - img [ref=e8]
      - heading "Welcome Back" [level=1] [ref=e11]
      - paragraph [ref=e12]: Sign in to access the dashboard
    - generic [ref=e13]:
      - generic [ref=e14]:
        - text: Email Address
        - generic [ref=e15]:
          - img [ref=e16]
          - textbox "admin@news.com" [ref=e19]
      - generic [ref=e20]:
        - text: Password
        - generic [ref=e21]:
          - img [ref=e22]
          - textbox "••••••••" [ref=e25]
      - generic [ref=e27] [cursor=pointer]:
        - checkbox "Remember me" [ref=e28]
        - generic [ref=e29]: Remember me
      - button "Sign In" [ref=e30]:
        - generic [ref=e31]: Sign In
        - img [ref=e33]
    - generic [ref=e36]:
      - paragraph [ref=e37]:
        - text: Forgot password?
        - link "Contact Support" [ref=e38] [cursor=pointer]:
          - /url: mailto:support@news-dashboard.com
      - generic [ref=e40]: Version 1.2.4
  - generic [ref=e41]:
    - img [ref=e43]
    - button "Open Tanstack query devtools" [ref=e91] [cursor=pointer]:
      - img [ref=e92]
  - button "Open Next.js Dev Tools" [ref=e145] [cursor=pointer]:
    - img [ref=e146]
  - alert [ref=e149]
```