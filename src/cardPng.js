const formatNumber = new Intl.NumberFormat("en-US");

function highResPfp(url) {
  return String(url || "").replace(/_(normal|bigger|mini)(\.(?:jpe?g|png|webp))(\?.*)?$/i, "_400x400$2$3");
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = url;
  });
}

function drawCover(context, image, x, y, width, height) {
  const scale = Math.max(width / image.width, height / image.height);
  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;
  context.drawImage(image, x + (width - drawWidth) / 2, y + (height - drawHeight) / 2, drawWidth, drawHeight);
}

export async function renderChogCardPng(user, rank) {
  const canvas = document.createElement("canvas");
  canvas.width = 1000;
  canvas.height = 1400;
  const context = canvas.getContext("2d");

  context.fillStyle = "#110a1e";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#25133c";
  context.fillRect(0, 0, 1000, 700);

  try {
    const image = await loadImage(highResPfp(user.pfp));
    drawCover(context, image, 0, 0, 1000, 700);
  } catch {
    context.fillStyle = "#8d43ff";
    context.font = "bold 220px Arial";
    context.textAlign = "center";
    context.fillText(user.username.slice(0, 1).toUpperCase(), 500, 430);
  }

  context.fillStyle = "#09060f";
  context.fillRect(40, 40, 240, 72);
  context.fillRect(840, 40, 120, 72);
  context.strokeStyle = "#bdff00";
  context.lineWidth = 4;
  context.strokeRect(40, 40, 240, 72);
  context.strokeRect(840, 40, 120, 72);
  context.fillStyle = "#bdff00";
  context.textAlign = "left";
  context.font = "bold 30px Arial";
  context.fillText("CHOG CARD", 64, 87);
  context.textAlign = "center";
  context.font = "bold 36px Arial";
  context.fillText(`#${rank}`, 900, 87);

  context.fillStyle = "#110a1e";
  context.fillRect(0, 700, 1000, 700);
  context.fillStyle = "#bdff00";
  context.textAlign = "left";
  context.font = "bold 23px monospace";
  context.fillText("@CHOGNFT COMMUNITY SIGNAL", 54, 765);
  context.fillStyle = "#f8f5ff";
  context.font = "bold 72px Impact, Arial Narrow, Arial";
  const username = `@${user.username}`;
  context.fillText(username.length > 20 ? `${username.slice(0, 19)}…` : username, 54, 850);

  const metrics = [
    ["POSTS", user.posts], ["LIKES", user.likes], ["REPLIES", user.reply],
    ["REPOSTS", user.repost], ["VIEWS", user.views], ["RANK", `#${rank}`],
  ];
  const startX = 54;
  const startY = 910;
  const cellWidth = 297;
  const cellHeight = 145;
  metrics.forEach(([label, value], index) => {
    const column = index % 3;
    const row = Math.floor(index / 3);
    const x = startX + column * cellWidth;
    const y = startY + row * cellHeight;
    context.strokeStyle = "#4b2868";
    context.lineWidth = 3;
    context.strokeRect(x, y, cellWidth, cellHeight);
    context.fillStyle = "#9f90b3";
    context.font = "bold 21px Arial";
    context.fillText(label, x + 20, y + 38);
    context.fillStyle = index >= 4 ? "#bdff00" : "#f8f5ff";
    context.font = "bold 34px Arial";
    context.fillText(typeof value === "number" ? formatNumber.format(value) : value, x + 20, y + 94);
  });

  context.fillStyle = "#8d43ff";
  context.fillRect(0, 1378, 1000, 22);

  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("PNG export failed")), "image/png"));
}