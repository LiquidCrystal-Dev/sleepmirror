const supabaseClient = supabase.createClient(
    "https://kobdgillcqzvewigpuxg.supabase.co",
    "sb_publishable_lPeE6Kk2OsNJcojj73mG8w_lYsyUAIX"
);

async function loadAnalytics() {
    // 1. Fetch all saved rows from calcWeights
    const { data, error } = await supabaseClient
        .from("calcWeights")
        .select("hours, distractionsWeight, mentalHealthWeight, sleepQualityWeight, sleepDeficiencyWeight");

    if (error) {
        console.error("Error loading analytics:", error.message);
        return;
    }

    const totalEntriesEl = document.getElementById("totalEntries");

    // 2. Handle empty database state
    if (!data || data.length === 0) {
        if (totalEntriesEl) totalEntriesEl.textContent = "0";
        return;
    }

    // 3. Sum every column across all rows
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

    // 4. Calculate averages and update the page
    document.getElementById("avgHours").textContent = (totalHours / count).toFixed(1) + " hours";
    document.getElementById("avgDistractions").textContent = toPercent(totalDistractions);
    document.getElementById("avgMentalHealth").textContent = toPercent(totalMentalHealth);
    document.getElementById("avgSleepQuality").textContent = toPercent(totalSleepQuality);
    document.getElementById("avgSleepDeficiency").textContent = toPercent(totalSleepDeficiency);

    if (totalEntriesEl) {
        totalEntriesEl.textContent = count;
    }
}

// Load initial averages immediately
loadAnalytics();

// 5. Listen for new quiz submissions in real time
supabaseClient
    .channel("live-sleep-analytics")
    .on(
        "postgres_changes",
        {
            event: "*", // Updates on INSERT, UPDATE, or DELETE
            schema: "public",
            table: "calcWeights"
        },
        () => {
            loadAnalytics();
        }
    )
    .subscribe();


setInterval(loadAnalytics, 5000);
