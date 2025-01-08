import { useState } from "react";

export const useModalManager = <T>() => {
  const [activeData, setActiveData] = useState<T | undefined>(undefined);
  const [isModalOpen, setModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);

  const openModal = (data?: T) => {
    setActiveData(data);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setActiveData(undefined);
  };

  const openDeleteModal = (data: T) => {
    setActiveData(data);
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setDeleteModalOpen(false);
    setActiveData(undefined);
  };

  return {
    activeData,
    isModalOpen,
    isDeleteModalOpen,
    openModal,
    closeModal,
    openDeleteModal,
    closeDeleteModal,
  };
};
