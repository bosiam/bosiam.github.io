---
title: "{{ replace .File.ContentBaseName "-" " " | title }}"
date: {{ .Date }}
draft: true
slug: "{{ .File.ContentBaseName }}"
summary: "在这里填写一句话摘要（同时作为博客列表简介与微信公众号摘要参考）"
tags: []
categories: ["技术"]
cover:
  image: ""
  alt: ""
  caption: ""
  relative: true
---

> 一句话引出本文要解决的问题或核心结论。

## 背景

在这里描述问题背景与上下文。

## 核心实现

```js
console.log("Hello, Hugo & WeChat!");
```

## 总结

- 要点一
- 要点二
