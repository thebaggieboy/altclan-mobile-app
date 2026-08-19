import { brandsApi } from './api';

// Chat rooms
export const fetchChatRooms = async () => {
    try {
        const response = await brandsApi.get('/chat/rooms/');
        return response.data;
    } catch (error) {
        console.error('Error fetching chat rooms:', error);
        throw error;
    }
};

// Messages for a room
export const fetchMessages = async (roomName: string) => {
    try {
        const response = await brandsApi.get(`/chat/rooms/${roomName}/messages/`);
        return response.data;
    } catch (error) {
        console.error(`Error fetching messages for room ${roomName}:`, error);
        throw error;
    }
};

// Create or get existing chat room
export const createOrGetChatRoom = async (roomName: string, participantIds: number[] = []) => {
    try {
        const response = await brandsApi.post('/chat/rooms/create/', {
            name: roomName,
            participant_ids: participantIds,
        });
        return response.data;
    } catch (error) {
        console.error('Error creating chat room:', error);
        throw error;
    }
};

// Send a message via REST
export const sendMessage = async (roomName: string, content: string, senderId?: number) => {
    try {
        const response = await brandsApi.post(`/chat/rooms/${roomName}/messages/send/`, {
            content,
            sender_id: senderId,
        });
        return response.data;
    } catch (error) {
        console.error('Error sending message:', error);
        throw error;
    }
};
