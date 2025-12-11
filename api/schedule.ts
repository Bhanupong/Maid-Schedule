import type { VercelRequest, VercelResponse } from '@vercel/node';
import { google } from 'googleapis';

const SPREADSHEET_ID = process.env.SPREADSHEET_ID || '1-m1z07MAoAiBb2A9xGuwDOEftmEpG_xxw534ApLvJ7U';

// Zone metadata for styling
const zoneMeta: Record<string, { icon: string; style: string; desc: string }> = {
    "Sale Floor": { icon: "🛒", style: "grad-green", desc: "พื้นที่ขาย" },
    "Mall": { icon: "🏬", style: "grad-blue", desc: "ทางเดิน/ร้านค้าเช่า" },
    "Food Court": { icon: "🍽️", style: "grad-yellow", desc: "ศูนย์อาหาร" },
    "Garden & Parking": { icon: "🌳", style: "grad-orange", desc: "สวนและลานจอดรถ" }
};

/**
 * Convert time value to HH:mm format
 * Handles both Date serial numbers and string times
 */
function formatTime(value: unknown): string {
    if (!value) return '';

    // If it's a number (Excel/Sheets time serial), convert to HH:mm
    if (typeof value === 'number') {
        const totalMinutes = Math.round(value * 24 * 60);
        const hours = Math.floor(totalMinutes / 60) % 24;
        const minutes = totalMinutes % 60;
        return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    }

    // If it's already a string, try to extract time
    const str = String(value);

    // Check if it's a date string with time
    const dateMatch = str.match(/(\d{1,2}):(\d{2})/);
    if (dateMatch) {
        const hours = dateMatch[1].padStart(2, '0');
        const minutes = dateMatch[2].padStart(2, '0');
        return `${hours}:${minutes}`;
    }

    return str;
}

async function getAuthClient() {
    const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');

    if (!email || !privateKey) {
        throw new Error('Missing Google credentials in environment variables');
    }

    const auth = new google.auth.GoogleAuth({
        credentials: {
            client_email: email,
            private_key: privateKey,
        },
        scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
    });

    return auth;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    try {
        const auth = await getAuthClient();
        const sheets = google.sheets({ version: 'v4', auth });

        // Read Config sheet
        const configResponse = await sheets.spreadsheets.values.get({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Config!A2:D',
        });

        // Read Schedule sheet
        const scheduleResponse = await sheets.spreadsheets.values.get({
            spreadsheetId: SPREADSHEET_ID,
            range: 'Schedule!A2:J',
        });

        const configRows = configResponse.data.values || [];
        const scheduleRows = scheduleResponse.data.values || [];

        // Build config object
        const config: Record<string, { uniform: string; breakTable: string; wi: string }> = {};
        for (const row of configRows) {
            const areaName = row[0] || '';
            if (areaName) {
                config[areaName] = {
                    uniform: row[1] || '',
                    breakTable: row[2] || '',
                    wi: row[3] || '',
                };
            }
        }

        // Build schedule object and collect zones/areas
        const schedule: Record<string, Array<{
            start: string;
            end: string;
            title: string;
            note: string;
            owner: string;
            specialLink: string;
            sopLink: string;
        }>> = {};

        const zoneAreasMap: Record<string, Set<string>> = {};

        for (const row of scheduleRows) {
            const zoneName = row[0] || '';
            const areaName = row[1] || '';
            const shift = row[2] || '';

            if (!zoneName || !areaName || !shift) continue;

            // Track areas per zone
            if (!zoneAreasMap[zoneName]) {
                zoneAreasMap[zoneName] = new Set();
            }
            zoneAreasMap[zoneName].add(areaName);

            // Build schedule key
            const key = `${zoneName}_${areaName}_${shift}`;

            if (!schedule[key]) {
                schedule[key] = [];
            }

            schedule[key].push({
                start: formatTime(row[3]),
                end: formatTime(row[4]),
                title: row[5] || '',
                note: row[6] || '',
                owner: row[7] || '',
                specialLink: row[8] || '',
                sopLink: row[9] || '',
            });
        }

        // Build zones array
        const zones = Object.keys(zoneAreasMap).map(zoneName => {
            const meta = zoneMeta[zoneName] || { icon: '📍', style: 'grad-gray', desc: zoneName };
            return {
                id: zoneName,
                name: zoneName,
                icon: meta.icon,
                style: meta.style,
                desc: meta.desc,
                areas: Array.from(zoneAreasMap[zoneName]).sort(),
            };
        });

        return res.status(200).json({
            success: true,
            zones,
            schedule,
            config,
        });

    } catch (error) {
        console.error('API Error:', error);
        return res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error',
        });
    }
}
