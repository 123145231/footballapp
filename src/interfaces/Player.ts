export interface Player {
    id: number;
    name: string;
    first_name: string | null;
    last_name: string | null;
    date_of_birth: string;
    nationality: string;
    position: string | null;
    shirt_number: number | null;
    role: string;
    last_updated: string;
    created_at: string;
    updated_at: string;
    pivot: {
        team_id: number;
        person_id: number;
        created_at: string | null;
        updated_at: string | null;
    };
}