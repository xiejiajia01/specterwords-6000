import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const text = searchParams.get('text');
    const voice = searchParams.get('voice') || 'female'; // default to female

    if (!text) {
        return NextResponse.json({ error: 'Missing text parameter' }, { status: 400 });
    }

    // Select voice based on parameter
    const voiceName = voice === 'male'
        ? 'Microsoft Server Speech Text to Speech Voice (en-GB, RyanNeural)'
        : 'Microsoft Server Speech Text to Speech Voice (en-GB, LibbyNeural)';

    try {
        // Call the external TTS API with proper authentication
        const apiUrl = `https://ms-ra-forwarder-1-gamma.vercel.app/api/text-to-speech?voice=${encodeURIComponent(voiceName)}&volume=100&pitch=0&personality=undefined&rate=0&text=${encodeURIComponent(text)}`;

        const response = await fetch(apiUrl, {
            headers: {
                'Authorization': 'Bearer word'
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        // Get the audio blob
        const audioBlob = await response.blob();

        // Return the audio with proper headers
        return new NextResponse(audioBlob, {
            headers: {
                'Content-Type': 'audio/mpeg',
                'Cache-Control': 'public, max-age=31536000',
            },
        });
    } catch (error) {
        console.error('Error fetching audio:', error);
        return NextResponse.json({ error: 'Failed to fetch audio' }, { status: 500 });
    }
}
