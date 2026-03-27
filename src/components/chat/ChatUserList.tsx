import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import axios from 'axios';

import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { useAuth } from '../../context/AuthContext';

interface ChatUserListProps {
  conversations: any[];
}

export const ChatUserList: React.FC<ChatUserListProps> = ({ conversations }) => {
  const navigate = useNavigate();
  const { userId: activeUserId } = useParams<{ userId: string }>();
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState<any[]>([]);
  const token = localStorage.getItem("token");

  // 🔥 Fetch users from backend
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/users",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setUsers(res.data);

      } catch (error) {
        console.log(error);
      }
    };

    fetchUsers();
  }, []);

  if (!currentUser) return null;

  const getUserById = (id: string) => {
    return users.find(u => u._id === id);
  };

  const handleSelectUser = (userId: string) => {
    navigate(`/chat/${userId}`);
  };

  return (
    <div className="bg-white border-r border-gray-200 w-full md:w-64 overflow-y-auto">
      <div className="py-4">
        <h2 className="px-4 text-lg font-semibold text-gray-800 mb-4">Messages</h2>

        <div className="space-y-1">
          {conversations.length > 0 ? (
            conversations.map(conversation => {

              const otherParticipantId = conversation.participants.find(
                (id: string) => id !== currentUser._id
              );

              if (!otherParticipantId) return null;

              const otherUser = getUserById(otherParticipantId);
              if (!otherUser) return null;

              const lastMessage = conversation.lastMessage;
              const isActive = activeUserId === otherParticipantId;

              return (
                <div
                  key={conversation._id || conversation.id}
                  className={`px-4 py-3 flex cursor-pointer ${
                    isActive
                      ? 'bg-primary-50 border-l-4 border-primary-600'
                      : 'hover:bg-gray-50 border-l-4 border-transparent'
                  }`}
                  onClick={() => handleSelectUser(otherUser._id)}
                >
                  <Avatar
                    src={otherUser.avatarUrl || ""}
                    alt={otherUser.name}
                    size="md"
                    status={otherUser.isOnline ? 'online' : 'offline'}
                    className="mr-3"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between">
                      <h3 className="text-sm font-medium truncate">
                        {otherUser.name}
                      </h3>

                      {lastMessage && (
                        <span className="text-xs text-gray-500">
                          {formatDistanceToNow(new Date(lastMessage.timestamp))}
                        </span>
                      )}
                    </div>

                    <div className="flex justify-between mt-1">
                      {lastMessage && (
                        <p className="text-xs text-gray-600 truncate">
                          {lastMessage.senderId === currentUser._id ? 'You: ' : ''}
                          {lastMessage.content}
                        </p>
                      )}

                      {lastMessage && !lastMessage.isRead && lastMessage.senderId !== currentUser._id && (
                        <Badge variant="primary" size="sm">New</Badge>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="px-4 py-8 text-center">
              <p className="text-sm text-gray-500">No conversations yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};