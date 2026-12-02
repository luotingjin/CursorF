# 活动分享落地页（营销日历 H5 原型）

通用电商/服务平台活动分享页：同一布局，按平台换肤。

## 预览

```bash
python3 -m http.server 8765 --directory web/share-landing
```

打开 http://127.0.0.1:8765/  

示例：

- http://127.0.0.1:8765/?platform=jd&status=ongoing
- http://127.0.0.1:8765/?platform=taobao&status=ongoing
- http://127.0.0.1:8765/?platform=didi&status=upcoming

设计说明见 Project 文档：`docs/activity-share-landing.md`（Agent Store）。
