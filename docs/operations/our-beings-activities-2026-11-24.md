# 网站活动运维

`ourbeings.com` 由 `bgrj/NotionNext` 的 `ourbeings.com` 分支构建。活动接口为 `/api/our-beings/v1`，使用网站的 Clerk 会话和 Redis。列表、详情、预约、通知、站内交流及地名搜索继续通过现有入口提供。

网站活动按 `clerk:` 发起人归属检索。发起人管理私密草稿、发布和安排。已预约成员可以查看参与说明；取消预约收回该访问权限。活动记录和索引使用 `wuzai:{activities:v1}:` 命名空间，更新与索引使用原子操作。活动数据需要独立于缓存清理。

小程序后台源码由私有仓库 `bgrj/Our-Being` 管理。`ourbeings.cn` 承载小程序管理台和接口。网站的文章、个人资料与公开作品继续使用网站自身的 Notion 和 Clerk 数据。
