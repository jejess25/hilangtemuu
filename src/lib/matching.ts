import { prisma } from "./prisma";

// Basic word overlap helper for simple keyword similarity
function calculateTextSimilarity(str1: string, str2: string): number {
  const s1 = str1.toLowerCase().replace(/[^a-z0-9\s]/g, "");
  const s2 = str2.toLowerCase().replace(/[^a-z0-9\s]/g, "");
  
  const words1 = new Set(s1.split(/\s+/).filter(w => w.length > 2));
  const words2 = new Set(s2.split(/\s+/).filter(w => w.length > 2));
  
  if (words1.size === 0 || words2.size === 0) return 0;
  
  let intersection = 0;
  words1.forEach(word => {
    if (words2.has(word)) intersection++;
  });
  
  const union = new Set([...words1, ...words2]).size;
  return Math.round((intersection / union) * 100);
}

export async function triggerMatchingEngine(newReportId: string) {
  try {
    const newReport = await prisma.report.findUnique({
      where: { id: newReportId },
    });

    if (!newReport || newReport.status !== "OPEN") return;

    const oppositeType = newReport.type === "LOST" ? "FOUND" : "LOST";

    // Find all active reports of the opposite type
    const candidates = await prisma.report.findMany({
      where: {
        type: oppositeType,
        status: "OPEN",
        categoryId: newReport.categoryId,
        // Exclude own reports
        reporterId: { not: newReport.reporterId },
      },
    });

    for (const candidate of candidates) {
      let score = 0;

      // 1. Category matches: we already filtered by category, so add 40 points
      score += 40;

      // 2. Text Similarity (Title & Description): up to 30 points
      const titleSim = calculateTextSimilarity(newReport.title, candidate.title);
      const descSim = calculateTextSimilarity(newReport.description, candidate.description);
      const textSim = Math.max(titleSim, descSim);
      score += Math.round((textSim / 100) * 30);

      // 3. Location: up to 20 points
      const locSim = calculateTextSimilarity(newReport.location, candidate.location);
      score += Math.round((locSim / 100) * 20);

      // 4. Date Proximity: up to 10 points
      const timeDiffMs = Math.abs(newReport.dateEvent.getTime() - candidate.dateEvent.getTime());
      const daysDiff = timeDiffMs / (1000 * 60 * 60 * 24);
      if (daysDiff <= 1) {
        score += 10;
      } else if (daysDiff <= 3) {
        score += 7;
      } else if (daysDiff <= 7) {
        score += 4;
      }

      // If score is above threshold (e.g. 60%), save to Matches table
      if (score >= 60) {
        const reportLostId = newReport.type === "LOST" ? newReport.id : candidate.id;
        const reportFoundId = newReport.type === "FOUND" ? newReport.id : candidate.id;

        // Check if match already exists
        const existingMatch = await prisma.match.findFirst({
          where: {
            reportLostId,
            reportFoundId,
          },
        });

        if (!existingMatch) {
          const match = await prisma.match.create({
            data: {
              reportLostId,
              reportFoundId,
              score,
              status: "PENDING",
            },
          });

          // Create notification for BOTH owner and finder
          const lostReportObj = newReport.type === "LOST" ? newReport : candidate;
          const foundReportObj = newReport.type === "FOUND" ? newReport : candidate;

          await prisma.notification.createMany({
            data: [
              {
                userId: lostReportObj.reporterId,
                title: "Potensi barang hilang ditemukan!",
                message: `Laporan "${lostReportObj.title}" Anda memiliki kecocokan ${score}% dengan temuan "${foundReportObj.title}".`,
              },
              {
                userId: foundReportObj.reporterId,
                title: "Seseorang mungkin kehilangan barang ini!",
                message: `Laporan temuan "${foundReportObj.title}" Anda memiliki kecocokan ${score}% dengan laporan kehilangan "${lostReportObj.title}".`,
              },
            ],
          });
        }
      }
    }
  } catch (error) {
    console.error("Matching engine error:", error);
  }
}
