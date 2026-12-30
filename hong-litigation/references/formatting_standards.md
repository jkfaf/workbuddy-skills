# 起诉状/仲裁申请书格式标准

## 字体

| 元素 | 字体 | 字号 | 加粗 | 对齐 |
|------|------|------|------|------|
| 标题（民事起诉状/仲裁申请书） | Times New Roman | 18pt | 是 | 居中 |
| 原告/申请人信息 | Times New Roman | 14pt | 是 | 两端对齐 |
| 法定代表人信息 | Times New Roman | 14pt | 否 | 两端对齐 |
| 被告/被申请人信息 | Times New Roman | 14pt | 是 | 两端对齐 |
| "诉讼请求："/"仲裁请求：" | Times New Roman | 14pt | 是 | 两端对齐 |
| 请求项（1. 2. 3. …） | Times New Roman | 14pt | 否 | 两端对齐 |
| "事实与理由：" | Times New Roman | 14pt | 是 | 两端对齐 |
| 正文段落 | Times New Roman | 14pt | 否 | 两端对齐 |
| "此致" | Times New Roman | 14pt | 否 | 左对齐 |
| 受理机构名称 | Times New Roman | 14pt | 否 | 左对齐 |
| 具状人/申请人 | Times New Roman | 14pt | 否 | 右对齐 |
| 日期 | Times New Roman | 14pt | 否 | 右对齐 |

## 段落格式

- **首行缩进**：2字符（约0.74cm），适用于当事人信息、诉讼请求项、正文段落
- **标题、此致、受理机构、具状人、日期**：无首行缩进
- **行距**：固定值28磅
- **段前距**：0磅
- **段后距**：0磅（标题段后12磅）

## 页面设置

- **上边距**：2.54cm
- **下边距**：2.54cm
- **左边距**：2.54cm
- **右边距**：2.54cm

## 东亚字体设置

python-docx中设置中文字体需同时设置 `w:eastAsia`、`w:ascii`、`w:hAnsi` 三个属性：

```python
from docx.oxml.ns import qn

rPr = run._element.get_or_add_rPr()
rFonts = rPr.find(qn('w:rFonts'))
if rFonts is None:
    rFonts = rPr.makeelement(qn('w:rFonts'), {})
    rPr.insert(0, rFonts)
rFonts.set(qn('w:eastAsia'), 'Times New Roman')
rFonts.set(qn('w:ascii'), 'Times New Roman')
rFonts.set(qn('w:hAnsi'), 'Times New Roman')
```

## 诉讼请求标准结构

1. 腾退并返还房屋/门面
2. 支付截至某日止的拖欠房屋占有使用费（固定金额）
3. 支付自某日次日起至实际腾退之日止的房屋占有使用费（按月计算）
4. 支付逾期付款利息（以欠费金额为基数，按同期一年期LPR四倍计算，自指定日期起算至实际付清之日止）
5. 诉讼/仲裁费用由被告/被申请人承担

## 注意事项

- 每项诉讼请求末尾用分号"；"，最后一项用句号"。"
- 金额一律用中文大写"人民币XXX元"
- 日期格式：YYYY年M月D日
- 具状人/申请人后需加"（盖章）"
- 仲裁申请书使用"申请人/被申请人"，起诉状使用"原告/被告"
- "贵院"用于起诉状，"贵会"用于仲裁申请书
