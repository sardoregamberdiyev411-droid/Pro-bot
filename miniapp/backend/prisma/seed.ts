import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
const videos = [
  { id: "demo-koinot-sari", title: "Koinot sari", category: "Ta’lim", year: 2026, durationLabel: "12 daqiqa", description: "Quyosh tizimi va koinot haqidagi ommabop ilmiy lavha.", colorA: "#284b70", colorB: "#101b2d" },
  { id: "demo-yashil-sayyora", title: "Yashil sayyora", category: "Multfilm", year: 2025, durationLabel: "24 daqiqa", description: "Tabiatni asrash haqida oilaviy animatsion hikoya.", colorA: "#32734d", colorB: "#132d25" },
  { id: "demo-eski-shahar", title: "Eski shahar", category: "Film", year: 2026, durationLabel: "1 soat 32 daqiqa", description: "Tarixiy shahar me’morchiligi haqida badiiy hikoya.", colorA: "#9a633a", colorB: "#342116" },
  { id: "demo-robot-dostlar", title: "Robot do‘stlar", category: "Multfilm", year: 2026, durationLabel: "18 daqiqa", description: "Jamoaviylik va ijodiy muammolar yechimi haqidagi animatsiya.", colorA: "#6c4c9b", colorB: "#241b39" },
  { id: "demo-kodlash-asoslari", title: "Kodlash asoslari", category: "Ta’lim", year: 2026, durationLabel: "16 daqiqa", description: "Dasturlash tushunchalariga kirish darsi.", colorA: "#28716d", colorB: "#122b2b" }
];
try {
  for (const video of videos) {
    const { id, ...data } = video;
    await prisma.video.upsert({ where: { id }, create: { id, ...data, published: true }, update: { ...data, published: true } });
  }
  console.log("Seed videos upserted:", videos.length);
} finally { await prisma.$disconnect(); }
