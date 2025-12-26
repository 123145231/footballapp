import React, { useEffect, useState } from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";

interface Team {
    id: number;
    name: string;
    crest: string | null;
}

interface Fixture {
    id: number;
    competition: { name: string; emblem?: string };
    utcDate: string;
    status: string;
    homeTeam: Team;
    awayTeam: Team;
    score: {
        fullTime: { home: number | null; away: number | null };
        halfTime?: { home: number | null; away: number | null };
        extraTime?: { home: number | null; away: number | null };
        penalties?: { home: number | null; away: number | null };
    };
}

export interface MatchResultCardProps {
    fixture: Fixture;
}

const MatchResultCard: React.FC<MatchResultCardProps> = ({ fixture }) => {
    const router = useRouter();
    const [matchStatus, setMatchStatus] = useState<string>(fixture.status);

    useEffect(() => {
        if (fixture.status === "LIVE") {
            const matchStartTime = new Date(fixture.utcDate).getTime();
            const interval = setInterval(() => {
                const currentTime = new Date().getTime();
                const elapsedMinutes = Math.floor(
                    (currentTime - matchStartTime) / 60000
                );
                setMatchStatus(`${elapsedMinutes}'`);
            }, 60000);

            return () => clearInterval(interval);
        }
    }, [fixture.status, fixture.utcDate]);
    const getDisplayStatus = (status: string) => {
        if (status === "FINISHED" || status === "FT") return "Kết thúc";
        if (status === "LIVE") return matchStatus;
        if (status === "TIMED" || status === "SCHEDULED") return "Sắp diễn ra";
        if (status === "POSTPONED") return "Hoãn";
        if (status === "SUSPENDED") return "Tạm dừng";
        if (status === "CANCELED") return "Hủy";
        if (status === "AWARDED") return "Quyết định hành chính";
        if (status === "IN_PLAY") return "Đang diễn ra";
        if (status === "PAUSED") return "Tạm nghỉ";
        if (status === "EXTRA_TIME") return "Hiệp phụ";
        if (status === "PENALTY_SHOOTOUT") return "Luân lưu";
        return status;
    };

    const handlePress = () => {
        if (typeof fixture.id === "number" && !isNaN(fixture.id)) {
            console.log(`Navigating to fixture with ID: ${fixture.id}`);
            if (fixture.status === "FINISHED" || fixture.status === "FT") {
                router.push({
                    pathname: "/FixtureDetail",
                    params: { id: fixture.id.toString() },
                });
            } else {
                router.push({
                    pathname: "/MatchPrediction",
                    params: { id: fixture.id.toString() },
                });
            }

        } else {
            console.error("Invalid fixture ID:", fixture.id);
        }
    };

    return (
        <TouchableOpacity
            onPress={handlePress}
            style={[
                styles.card,
                { width: 320, height: 150, alignSelf: "flex-start" },
            ]}
        >
            <View style={styles.headerRow}>
                {fixture.competition.emblem ? (
                    <Image
                        source={{ uri: fixture.competition.emblem }}
                        style={styles.competitionLogo}
                    />
                ) : null}<Text
                    style={
                        fixture.status === "FINISHED" || fixture.status === "FT"
                            ? [styles.matchStatus, { color: "#333" }]
                            : fixture.status === "TIMED" || fixture.status === "SCHEDULED"
                                ? [styles.matchStatus, { color: "#2563eb" }]
                                : fixture.status === "LIVE" || fixture.status === "IN_PLAY"
                                    ? [styles.matchStatus, { color: "#dc2626" }]
                                    : styles.matchStatus
                    }
                >
                    {getDisplayStatus(fixture.status)}
                </Text>
            </View>
            <View style={styles.scoreboardContainer}>
                <View style={styles.teamContainer}>
                    {fixture.homeTeam.crest ? (
                        <Image
                            source={{ uri: fixture.homeTeam.crest }}
                            style={styles.teamLogo}
                        />
                    ) : null}
                    <Text style={styles.teamName}>{fixture.homeTeam.name}</Text>
                </View>
                <View style={styles.scoreContainer}>
                    <Text style={styles.score}>
                        {fixture.score.fullTime.home ?? "-"} -{" "}
                        {fixture.score.fullTime.away ?? "-"}
                    </Text>
                </View>
                <View style={styles.teamContainer}>
                    {fixture.awayTeam.crest ? (
                        <Image
                            source={{ uri: fixture.awayTeam.crest }}
                            style={styles.teamLogo}
                        />
                    ) : null}
                    <Text style={styles.teamName}>{fixture.awayTeam.name}</Text>
                </View>
            </View>{fixture.status !== "LIVE" && fixture.status !== "IN_PLAY" && (
                <Text style={styles.matchDate}>
                    {fixture.status !== "LIVE" && fixture.status !== "IN_PLAY" && (
                        <Text style={styles.matchDate}>
                            {fixture.status === "TIMED" || fixture.status === "SCHEDULED"
                                ? new Date(fixture.utcDate).toLocaleString('vi-VN', {
                                    day: '2-digit',
                                    month: '2-digit',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })
                                : new Date(fixture.utcDate).toLocaleDateString()}
                        </Text>
                    )}
                </Text>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: "#fff",
        borderRadius: 12,
        marginBottom: 12,
        padding: 10,
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        position: "relative",
    },
    headerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
        paddingHorizontal: 4,
    },
    competitionLogo: {
        width: 24,
        height: 24,
        resizeMode: "contain",
    },
    matchStatus: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#e74c3c",
    },
    scoreboardContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    teamContainer: {
        alignItems: "center",
        flex: 1,
        paddingHorizontal: 5,
    },
    teamLogo: {
        width: 36,
        height: 36,
        marginBottom: 5,
        resizeMode: "contain",
    },
    teamName: {
        fontSize: 13,
        textAlign: "center",
        color: "#444",
        fontWeight: "500",
    },
    scoreContainer: {
        paddingHorizontal: 10,
    },
    score: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#111",
    },
    matchDate: {
        fontSize: 12,
        color: "#777",
        textAlign: "center",
        marginTop: 5,
        alignSelf: "center",
        maxWidth: "100%",
        overflow: "hidden",
        position: "absolute",
        bottom: 8,
        left: 0,
        right: 0,
    },
});

export default MatchResultCard;
