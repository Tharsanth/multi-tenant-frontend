'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { isAuthenticated, chatRoomApi, chatMessageApi, ChatRoom, ChatMessage, getCurrentUser } from '@/lib/api';
import Navbar from '@/components/Navbar';

export default function ChatPage() {
  const router = useRouter();
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [loading, setLoading] = useState(true);
  const currentUser = getCurrentUser();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
      return;
    }
    fetchRooms();
  }, [router]);

  useEffect(() => {
    if (selectedRoom?.id) {
      fetchMessages(selectedRoom.id);
    }
  }, [selectedRoom]);

  const fetchRooms = async () => {
    try {
      const response = await chatRoomApi.getAll();
      setRooms(response.data);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (roomId: number) => {
    try {
      const response = await chatMessageApi.getByRoomId(roomId);
      setMessages(response.data);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const createRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await chatRoomApi.create({
        name: newRoomName,
        isGroup: true,
      });
      setRooms([...rooms, response.data]);
      setShowModal(false);
      setNewRoomName('');
    } catch (error) {
      console.error('Error creating room:', error);
      alert('Failed to create room');
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoom || !newMessage.trim()) return;

    try {
      const response = await chatMessageApi.send({
        roomId: selectedRoom.id!,
        senderId: currentUser || 'unknown',
        content: newMessage,
        messageType: 'TEXT',
      });
      setMessages([...messages, response.data]);
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Chat Rooms</h1>
            <button
              onClick={() => setShowModal(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Create New Room
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-12 gap-6 h-[600px]">
              {/* Room List */}
              <div className="col-span-4 bg-white shadow rounded-lg overflow-hidden">
                <div className="px-4 py-3 border-b">
                  <h2 className="text-lg font-medium">Rooms</h2>
                </div>
                <div className="overflow-y-auto h-[calc(100%-60px)]">
                  {rooms.length === 0 ? (
                    <div className="p-4 text-center text-gray-500">
                      No rooms yet. Create one to start chatting.
                    </div>
                  ) : (
                    <ul className="divide-y divide-gray-200">
                      {rooms.map((room) => (
                        <li
                          key={room.id}
                          onClick={() => setSelectedRoom(room)}
                          className={`px-4 py-3 cursor-pointer hover:bg-gray-50 ${
                            selectedRoom?.id === room.id ? 'bg-blue-50' : ''
                          }`}
                        >
                          <div className="flex items-center">
                            <div className="flex-shrink-0">
                              <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium">
                                {room.name.charAt(0).toUpperCase()}
                              </div>
                            </div>
                            <div className="ml-3">
                              <p className="text-sm font-medium text-gray-900">{room.name}</p>
                              {room.description && (
                                <p className="text-xs text-gray-500 truncate">{room.description}</p>
                              )}
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* Chat Area */}
              <div className="col-span-8 bg-white shadow rounded-lg overflow-hidden flex flex-col">
                {selectedRoom ? (
                  <>
                    <div className="px-4 py-3 border-b">
                      <h2 className="text-lg font-medium">{selectedRoom.name}</h2>
                      {selectedRoom.description && (
                        <p className="text-sm text-gray-500">{selectedRoom.description}</p>
                      )}
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                      {messages.length === 0 ? (
                        <div className="text-center text-gray-500 mt-8">
                          No messages yet. Start the conversation!
                        </div>
                      ) : (
                        messages.map((message) => (
                          <div
                            key={message.id}
                            className={`flex ${
                              message.senderId === currentUser ? 'justify-end' : 'justify-start'
                            }`}
                          >
                            <div
                              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                                message.senderId === currentUser
                                  ? 'bg-blue-500 text-white'
                                  : 'bg-gray-200 text-gray-900'
                              }`}
                            >
                              <p className="text-xs font-medium mb-1 opacity-75">{message.senderId}</p>
                              <p className="text-sm">{message.content}</p>
                              {message.createdDate && (
                                <p className="text-xs mt-1 opacity-75">
                                  {new Date(message.createdDate).toLocaleTimeString()}
                                </p>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    <div className="border-t p-4">
                      <form onSubmit={sendMessage} className="flex space-x-2">
                        <input
                          type="text"
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          placeholder="Type your message..."
                          className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2 border"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                        >
                          Send
                        </button>
                      </form>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-500">
                    Select a room to start chatting
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Room Modal */}
      {showModal && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4">
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75" onClick={() => setShowModal(false)}></div>
            <div className="relative bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:max-w-lg sm:w-full sm:p-6">
              <form onSubmit={createRoom}>
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Create New Chat Room</h3>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Room Name *</label>
                    <input
                      type="text"
                      required
                      value={newRoomName}
                      onChange={(e) => setNewRoomName(e.target.value)}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border"
                      placeholder="General Discussion"
                    />
                  </div>
                </div>
                <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                  <button
                    type="submit"
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 sm:col-start-2 sm:text-sm"
                  >
                    Create
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 sm:mt-0 sm:col-start-1 sm:text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
