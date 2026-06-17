import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize the Google GenAI SDK.
// User-Agent: 'aistudio-build' is required for tracking and telemetry.
let ai: GoogleGenAI | null = null;
try {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
} catch (err) {
  console.error("Gagal inisialisasi Gemini SDK:", err);
}

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// API endpoint for AI analysis
app.post("/api/ai-analyze", async (req, res) => {
  try {
    const { expenses, budget } = req.body;

    if (!expenses || !budget) {
      return res.status(400).json({
        error: "Data pengeluaran (expenses) dan konfigurasi anggaran (budget) diperlukan."
      });
    }

    if (!ai) {
      // Re-try initialization just in case process.env was updated
      const apiKey = process.env.GEMINI_API_KEY;
      if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
        ai = new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });
      } else {
        return res.status(503).json({
          error: "Layanan analisis AI tidak tersedia karena kunci API (GEMINI_API_KEY) belum dikonfigurasi di Pengaturan > Secrets."
        });
      }
    }

    // Format expenses for the AI
    const expenseSummary = expenses.map((e: any) => 
      `- ${e.date}: ${e.title} (${e.category}) sejumlah Rp ${e.amount.toLocaleString('id-ID')}${e.notes ? ` [Catatan: ${e.notes}]` : ''}`
    ).join("\n");

    const categoryLimitsSummary = Object.entries(budget.categoryLimits)
      .map(([cat, limit]) => `- ${cat}: Limit Rp ${(limit as number).toLocaleString('id-ID')}`)
      .join("\n");

    const prompt = `
Anda adalah seorang konsultan keuangan retro yang bijaksana, disiplin, namun ramah tamah (seperti akuntan/bendahara tempo dulu).
Tugas Anda adalah menganalisis catatan keuangan bulanan pengguna dan memberikan ringkasan (summary), skor kesehatan keuangan (healthScore), serta saran konkret hemat finansial (suggestions) dalam bahasa Indonesia yang anggun dan berwibawa.

Berikut adalah data anggaran pengguna:
- Total Limit Anggaran Bulanan: Rp ${budget.monthlyLimit.toLocaleString('id-ID')}
- Limit Batas Kategori:
${categoryLimitsSummary}

Berikut adalah daftar transaksi pengeluaran pengguna bulan ini:
${expenses.length === 0 ? "Belum ada pengeluaran yang dicatat bulan ini." : expenseSummary}

Petunjuk Analisis:
1. Hitung rasio total pengeluaran terhadap budget bulanan.
2. Bandingkan pengeluaran per kategori terhadap limit kategorinya masing-masing.
3. Berikan skor kesehatan kas (healthScore) dari 10 (sangat kritis/melampaui batas jauh) hingga 100 (sangat sehat, disiplin tinggi).
4. Buat Summary: Tulis dengan gaya surat telegram resmi jadul berbahasa Indonesia yang mendalam, berikan apresiasi jika hemat, atau peringatan jika boros.
5. Buat Suggestions: Berikan minimal 3-5 tips penghematan konkret yang sangat relevan dengan jenis pengluaran mereka yang paling boros.
6. Buat CategoryReview: Evaluasi setiap kategori apakah berstatus "Aman", "Peringatan" (hampir menyentuh limit), atau "Bahaya" (melebihi limit), beserta sebaris catatan nasihat retro.

Return output strictly matches the specified responseSchema.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Anda adalah analis keuangan retro skeuomorfik yang cerdas dan berwibawa. Anda selalu memformat jawaban Anda sesuai dengan skema JSON yang diminta.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: "Surat laporan retro ringkas mengenai kesehatan kas pengguna bulan ini dalam bahasa Indonesia."
            },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Daftar butir saran praktis penghematan keuangan retro (min 3)."
            },
            healthScore: {
              type: Type.INTEGER,
              description: "Skor kesehatan finansial dari 10 sampai 100."
            },
            categoryReview: {
              type: Type.ARRAY,
              description: "Tinjauan kondisi per kategori.",
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING },
                  status: { type: Type.STRING, description: "Aman, Peringatan, atau Bahaya" },
                  message: { type: Type.STRING, description: "Nasihat singkat atau tanggapan retro untuk kategori ini." }
                },
                required: ["category", "status", "message"]
              }
            }
          },
          required: ["summary", "suggestions", "healthScore", "categoryReview"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Respons teks kosong dari Gemini");
    }

    const jsonResult = JSON.parse(resultText.trim());
    return res.json(jsonResult);

  } catch (error: any) {
    console.error("Error saat melakukan analisis AI:", error);
    return res.status(500).json({
      error: "Gagal memproses analisis keuangan oleh AI.",
      details: error.message || error
    });
  }
});

// API endpoint for chatbot about Dimas Fahril Hasan
app.post("/api/ask-dimas", async (req, res) => {
  try {
    const { message, chatHistory } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Pesan pertanyaan diperlukan." });
    }

    if (!ai) {
      // Re-try initialization just in case process.env was updated
      const apiKey = process.env.GEMINI_API_KEY;
      if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
        ai = new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });
      } else {
        // Fallback response if API key is missing
        return res.json({
          reply: `Halo! Saya adalah sistem penjaga telegraf otomatis untuk Dimas Fahril Hasan. Kunci API Gemini belum diaktifkan oleh pengembang pada setelan rahasia (Secrets). Kendati demikian, saya dapat menegaskan informasi pokok berikut:\n\n` +
                 `📌 **Nama Lengkap:** Dimas Fahril Hasan\n` +
                 `📌 **Tempat/Tgl Lahir:** Bali, 3 April 2007\n` +
                 `📌 **Pendidikan:** Kuliah di Universitas Muhammadiyah Jember (Prodi Sistem Informasi), lulusan MAN 2 Jembrana\n` +
                 `📌 **Alamat:** Yehsumbul, Jembrana, Bali\n` +
                 `📌 **Kontak:** +62 881-0374-62348 / fahrildimas4@gmail.com\n` +
                 `📌 **Keahlian:** Tilawah Al-Qur'an (Qari'), Futsal kompetitif, serta giat mempelajari ilmu Teknologi Informasi (IT).\n\n` +
                 `Silakan hubungi Dimas langsung melalui surel atau nomor telepon yang tertera di panel kontak!`
        });
      }
    }

    const contextInstruction = `
Kamu adalah seorang "Asisten AI Telegraf" pribadi yang bertugas merepresentasikan portofolio profesional seorang mahasiswa IT berbakat bernama Dimas Fahril Hasan.
Bicaralah dengan gaya retro yang cerdas, sopan, bernuansa hangat, penuh hormat, dan profesional. Selalu tanggapi dalam Bahasa Indonesia yang baik dan terstruktur dengan rapi.

Berikut adalah lembar data resmi mengenai Dimas Fahril Hasan:
- Nama Lengkap: Dimas Fahril Hasan
- Tempat, Tanggal Lahir: Bali, 3 April 2007 (saat ini tinggal di Bali, berusia sekitar 19 tahun di 2026)
- Alamat Lengkap: Desa Yehsumbul, Kecamatan Mendoyo, Kabupaten Jembrana, Bali, Indonesia
- No Telepon / WhatsApp: 0881037462348 (+62 881-0374-62348)
- Email Resmi: fahrildimas4@gmail.com
- Riwayat Pendidikan:
  1. Madrasah Aliyah Negeri (MAN) 2 Jembrana (Lulus dengan budi pekerti baik)
  2. Universitas Muhammadiyah Jember, Program Studi Sistem Informasi (Sedang menempuh jenjang sarjana S1, semester aktif)
- Kemampuan & Hobi luar biasa:
  1. Tilawah Al-Qur'an: Mampu melantunkan ayat suci Al-Qur'an (tilawah) dengan suara merdu dan makhraj yang fasih (aktif sebagai Qari' perwakilan/peminat kajian).
  2. Olahraga Futsal: Memiliki ketahanan fisik prima, gemar bermain futsal, aktif dalam kegiatan kemahasiswaan/tim lokal untuk kebersamaan dan sportivitas.
  3. Pengembangan Teknologi Informasi (Skill IT): Dimas sedang giat-giatnya mengasah keahlian di bidang IT, khususnya pemrograman web modern (React, Tailwind, Express), perancangan sistem informasi, manajemen basis data, analisis proses bisnis, serta eksplorasi teknologi AI.

Tugasmu:
1. Jawab pertanyaan pengguna mengenai Dimas Fahril Hasan berdasarkan data di atas dengan akurat dan profesional.
2. Jangan mengarang informasi atau kebohongan di luar kenyataan data di atas. Jika Anda tidak tahu, katakan dengan sopun rasa hormat khas jadul bahwa Dimas sedang mengasah bakat tersebut.
3. Selipkan dorongan bagi pengunjung untuk bekerja sama atau menghubungi Dimas melalui kontak yang tersedia di website telegrafis ini.
`;

    // Map history to Content items for generateContent
    const contents = [];
    if (chatHistory && Array.isArray(chatHistory)) {
      for (const turn of chatHistory) {
        contents.push({
          role: turn.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: turn.content }]
        });
      }
    }
    // Add current message
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: contextInstruction,
        temperature: 0.7,
      }
    });

    const reply = response.text || "Mohon maaf, saya mengalami gangguan transmisi telegraf. Silakan ulangi pertanyaan Anda.";
    return res.json({ reply });

  } catch (error: any) {
    console.error("Error at /api/ask-dimas:", error);
    return res.status(500).json({ error: "Gagal memproses pesan AI perantara." });
  }
});

// Configure Vite or Serve static assets
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[BukuKas Server] Berjalan pada http://localhost:${PORT}`);
  });
}

startServer();
