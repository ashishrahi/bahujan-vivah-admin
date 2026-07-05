"use client";

import { endpoints } from "@/data/endpoints";
import { Delete, Fetch } from "@/hooks/apiUtils";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import ImageViewModal from "../common/ImageViewModal";
import { IoTrashBin } from "react-icons/io5";

interface Message {
  _id: number;
  message: string;
  failed?: boolean;
  chatFile?: string;
  isSender: boolean;
  isSending?: boolean;
}

const Conversation = (props: any) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<HTMLDivElement | null>(null);
  const [viewImage, setViewImage] = useState<any>(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [deleteMessageId, setDeleteMessageId] = useState<any>();
  const senderName = props?.data.senderName;
  const receiverName = props?.data.receiverName;
  const conversationId = props?.data?.conversationId;
  const [page, setPage] = useState<any>(1);
  const [messages, setMessages] = useState<Message[]>(props?.data?.data ?? []); // all messages
  const [loading, setLoading] = useState<boolean>(false); // loading state for fetching messages
  const [currentPage, setCurrentPage] = useState<any>();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages]);

  const fetchPreviousMessages = async (page: number) => {
    try {
      if (conversationId) {
        const { data }: any = await Fetch(
          `${endpoints["Conversation"].read}${conversationId}`,
          { page: page }
        );
        const { result } = data;
        if (result && result.length > 0) return result;
        else return [];
      }
    } catch (error) {
      return [];
    }
  };

  const fetchMoreMessages = async () => {
    if (loading || page * messages.length < 20 * page) return;
    setLoading(true);
    try {
      const previousMessages: any = await fetchPreviousMessages(page + 1);
      if (!previousMessages) setPage((page: number) => page - 1);
      if (previousMessages && previousMessages.length > 0) {
        setPage((page: number) => page + 1);
        setMessages((prevMessages) => [...previousMessages, ...prevMessages]);
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    } finally {
      setLoading(false);
      setCurrentPage(page);
    }
  };

  const handelDeleteMessages = async (deleteMessageId: any) => {
    // if (loading) return;
    // setLoading(true);
    try {
      const res: any = await Delete(`chat/delete-message/${deleteMessageId}`);

      console.log(res);
      if (res.success) {
        const previousMessages: any = await fetchPreviousMessages(currentPage);
        if (previousMessages) {
          setMessages(previousMessages);
        }
      }
      setIsDeleteModalVisible(false);
    } catch (error) {
      console.error("Error fetching messages:", error);
      setIsDeleteModalVisible(false);
    } finally {
      setLoading(false);
    }
  };
  const handleViewImage = (image: any) => {
    setViewImage(image);
    setIsModalVisible(true);
  };

  const handleScroll = () => {
    if (messagesRef.current) {
      const { scrollTop } = messagesRef.current;
      if (scrollTop === 0) fetchMoreMessages();
    }
  };

  return (
    <>
      <div
        className={`transition-all duration-200 ease-linear ${
          messages.length === 0 ? "h-auto" : "max-h-[414px]"
        } flex flex-col`}
      >
        <div className="text-xl py-2 font-bold">
          Therapist Name: {receiverName}
        </div>
        <div className="text-xl py-2 font-bold">User Name: {senderName}</div>
        <ImageViewModal
          imageUrl={viewImage}
          isModalVisible={isModalVisible}
          setIsModalVisible={setIsModalVisible}
        />
        <div
          ref={messagesRef}
          onScroll={handleScroll}
          className="flex-grow bg-white shadow-lg rounded-2xl hide-scrollbar overflow-y-auto p-8"
        >
          {messages.map((msg) => (
            <div
              key={msg._id}
              className={`flex items-center mb-2 group relative ${
                msg.isSender ? "justify-end" : "justify-start"
              }`}
            >
              {!msg.isSender && (
                <div className="w-9 rounded-full uppercase h-9 flex justify-center text-xl font-semibold items-center bg-[#555D4D] text-white">
                  U
                </div>
              )}
               <button
                className={`text-red-600 opacity-0 group-hover:opacity-70 hover:!opacity-100 px-2 py-0.5 ${msg.isSender?"":"hidden"}`}
                onClick={() => {
                  setDeleteMessageId(msg?._id);
                  setIsDeleteModalVisible(true);
                }}
              >
                <IoTrashBin width={18} height={18} />
              </button>
              <div
                className={` ${
                  msg.isSender && !msg?.chatFile
                    ? "bg-[#555D4D] text-white mr-2"
                    : msg?.chatFile
                    ? "bg-white text-black ml-2"
                    : "bg-[#DDDFDB] text-black ml-2"
                } p-2 text-sm max-w-xs rounded-xl`}
              >
                {msg.message || (
                  <>
                    {msg?.chatFile && (
                      <Image
                        onClick={() => handleViewImage(msg?.chatFile)}
                        width={100}
                        height={100}
                        alt="sent image"
                        src={`/api/image?url=${msg?.chatFile}`}
                        className="p-2"
                      />
                    )}
                  </>
                )}
              </div>
              <button
                className={`text-red-600 opacity-0 group-hover:opacity-70 hover:!opacity-100 px-2 py-0.5 ${!msg.isSender?"":"hidden"}`}
                onClick={() => {
                  setDeleteMessageId(msg?._id);
                  setIsDeleteModalVisible(true);
                }}
              >
                <IoTrashBin width={18} height={18} />
              </button>
              {msg.isSender && (
                <div className="w-9 rounded-full uppercase h-9 flex justify-center text-xl font-semibold items-center bg-[#DDDFDB] text-black">
                  T
                </div>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>
      <div></div>
      {isDeleteModalVisible && (
        <div className="flex flex-col py-10 px-5 justify-center items-center w-1/3 rounded-xl mx-auto fixed top-20 right-0 left-0 z-50 bg-white border border-gray-50 shadow-lg gap-5">
          <h4 className="text-xl font-bold">Do you really want to Delete?</h4>
          <div className="flex justify-center items-center gap-5">
            <button
              onClick={() => handelDeleteMessages(deleteMessageId)}
              className="px-6 py-2 text-white text-lg rounded-xl bg-primary hover:bg-primary-dark"
            >
              Delete
            </button>
            <button
              onClick={() => setIsDeleteModalVisible(false)}
              className="px-6 py-2 text-white text-lg rounded-xl bg-gray-800 hover:bg-gray-900"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Conversation;
