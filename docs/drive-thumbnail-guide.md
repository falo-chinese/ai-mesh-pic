# Google Drive Thumbnail Guide

這份文件記錄 C4E / Falo AI Mesh 圖片中轉站在縮圖顯示上的失敗做法與正確做法。

## 結論

Google Drive 的「可開啟圖片網址」不一定等於「可放進 HTML `<img src="">` 的圖片網址」。

這次縮圖能正常顯示，是因為前端不再只使用：

```text
https://drive.google.com/uc?export=view&id=FILE_ID
```

而是優先使用 Google Drive 的 thumbnail endpoint：

```text
https://drive.google.com/thumbnail?id=FILE_ID&sz=w800
```

## 失敗做法

### 1. 直接使用 Google Drive 預覽頁

```text
https://drive.google.com/file/d/FILE_ID/view
https://drive.google.com/file/d/FILE_ID/preview
```

這類網址適合「人打開瀏覽器看」，但它通常不是圖片本體。放到 `<img src="">` 時，瀏覽器拿到的可能是 HTML 頁面、權限頁或 redirect 頁，所以縮圖不會顯示。

### 2. 只使用 `uc?export=view`

```text
https://drive.google.com/uc?export=view&id=FILE_ID
```

這個網址有時可以顯示，有時不行。原因可能包含 Drive 權限、redirect、cookie、檔案剛上傳尚未產生預覽、或 Google Drive 對嵌入圖片的處理差異。

所以它可以當 fallback，但不要當唯一縮圖來源。

## 正確做法

### Step 1: 從 URL 抽出 `FILE_ID`

支援兩種常見格式：

```text
https://drive.google.com/file/d/FILE_ID/view
https://drive.google.com/uc?export=view&id=FILE_ID
```

### Step 2: 依序嘗試多個縮圖來源

C4E 目前前端使用這個順序：

```text
1. https://drive.google.com/thumbnail?id=FILE_ID&sz=w800
2. https://lh3.googleusercontent.com/d/FILE_ID
3. https://drive.google.com/uc?export=view&id=FILE_ID
4. 使用者原始 image_url
```

第一個成功載入的 URL 就會顯示為縮圖。全部失敗才顯示「縮圖不可用」。

## 前端核心邏輯

```js
function thumbnailCandidates(url) {
  const value = String(url || '').trim();
  if (!value) return [];
  const fileMatch = value.match(/\/file\/d\/([^/]+)/);
  const idMatch = value.match(/[?&]id=([^&]+)/);
  const id = fileMatch ? fileMatch[1] : (idMatch ? idMatch[1] : '');
  if (!id) return [value];
  return [
    `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w800`,
    `https://lh3.googleusercontent.com/d/${encodeURIComponent(id)}`,
    `https://drive.google.com/uc?export=view&id=${encodeURIComponent(id)}`,
    value
  ];
}
```

```html
<img src="第一個候選 URL" onerror="advanceThumbnail(this)">
```

`onerror` 會在縮圖載入失敗時換下一個候選 URL。

## 權限條件

Google Drive 檔案仍然需要能被外部讀取。C4E 的 GAS 上傳流程會設定：

```js
file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
```

如果圖片不是由 C4E 上傳，而是使用者自己貼 Google Drive URL，仍要確認該檔案已設定「知道連結者可檢視」。

## MVP 原則

縮圖是輔助顯示，不是資料來源本身。

真正給 AI node / runtime 使用的主資料仍是：

```text
image_url
```

縮圖失敗時，不代表 relay record 壞掉；只代表瀏覽器無法用目前候選 URL 直接嵌入圖片。
