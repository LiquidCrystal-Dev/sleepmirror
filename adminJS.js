const supabaseClient = supabase.createClient(
    "https://kobdgillcqzvewigpuxg.supabase.co",
    "sb_publishable_lPeE6Kk2OsNJcojj73mG8w_lYsyUAIX"
);

function setText(id, value) {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
}

async function loadAnalytics() {
    const { data, error } = await supabaseClient
        .from("calcWeights")
        .select("hours, distractionsWeight, mentalHealthWeight, sleepQualityWeight, sleepDeficiencyWeight");

    if (error) {
        console.error("Error loading analytics:", error.message);
        return;
    }

    // Handle empty database state cleanly
    if (!data || data.length === 0) {
        setText("totalEntries", "0");
        setText("avgHours", "0.0 hours");
        setText("avgDistractions", "--");
        setText("avgMentalHealth", "--");
        setText("avgSleepQuality", "--");
        setText("avgSleepDeficiency", "--");
        return;
    }

    let totalHours = 0;
    let totalDistractions = 0;
    let totalMentalHealth = 0;
    let totalSleepQuality = 0;
    let totalSleepDeficiency = 0;

    data.forEach(row => {
        totalHours += Number(row.hours) || 0;
        totalDistractions += Number(row.distractionsWeight) || 0;
        totalMentalHealth += Number(row.mentalHealthWeight) || 0;
        totalSleepQuality += Number(row.sleepQualityWeight) || 0;
        totalSleepDeficiency += Number(row.sleepDeficiencyWeight) || 0;
    });

    const count = data.length;

    const toPercent = (total) => {
        const avg = total / count;
        const pct = ((avg + 3) / 6) * 100; // Change 3 and 6 to 6 and 12 if max score is ±6
        return Math.max(0, Math.min(100, pct)).toFixed(1) + "%";
    };

    setText("totalEntries", count);
    setText("avgHours", (totalHours / count).toFixed(1) + " hours");
    setText("avgDistractions", toPercent(totalDistractions));
    setText("avgMentalHealth", toPercent(totalMentalHealth));
    setText("avgSleepQuality", toPercent(totalSleepQuality));
    setText("avgSleepDeficiency", toPercent(totalSleepDeficiency));
}

loadAnalytics();

supabaseClient
    .channel("live-sleep-analytics")
    .on(
        "postgres_changes",
        {
            event: "*",
            schema: "public",
            table: "calcWeights"
        },
        () => {
            loadAnalytics();
        }
    )
    .subscribe();

setInterval(loadAnalytics, 5000);

