import { pool } from "../config/db";

export const createTeam = async (teamData: any, userId: number) => {
    const { teamName, region, activityDay, level } = teamData;

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [regionResult]: any = await conn.query(
            "SELECT id FROM region_codes WHERE name = ?",
            [region]
        );
        if (regionResult.length === 0) throw new Error("지역을 선택해주세요.");

        const [teamNameResult]: any = await conn.query(
            "SELECT id FROM teams WHERE team_name = ?",
            [teamName]
        );
        if (teamNameResult.length != 0) throw new Error("이미 존재하는 팀이름입니다.");

        const regionId = regionResult[0].id;

        const [teamResult]: any = await conn.query(
            "INSERT INTO teams (team_name, region_id, activity_day, level) VALUES (?, ?, ?, ?)",
            [teamName, regionId, activityDay, level]
        );
        const teamId = teamResult.insertId;

        // team_members 테이블 role
        // 0: 리더
        // 1: 일반 멤버
        await conn.query(
            "INSERT INTO team_members (team_id, user_id, role) VALUES (?, ?, ?)",
            [teamId, userId, 0]
        );

        await conn.commit();

        return {
            teamId,
            teamName,
            regionId,
            activityDay,
            level,
            leaderId: userId
        };
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
};
