import { useCallback, useMemo, useState } from "react";

export const useModalManager = <T>() => {
  const [activeData, setActiveData] = useState<T | undefined>(undefined);
  const [isModalOpen, setModalOpen] = useState(false);
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);

  const openModal = useCallback((data?: T) => {
    setActiveData(data);
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setActiveData(undefined);
  }, []);

  const openDeleteModal = useCallback((data: T) => {
    setActiveData(data);
    setDeleteModalOpen(true);
  }, []);

  const closeDeleteModal = useCallback(() => {
    setDeleteModalOpen(false);
    setActiveData(undefined);
  }, []);

  const memorizedValue = useMemo(
    () => ({ activeData, isModalOpen, isDeleteModalOpen, openModal, closeModal, openDeleteModal, closeDeleteModal }),
    [activeData, isModalOpen, isDeleteModalOpen, openModal, closeModal, openDeleteModal, closeDeleteModal],
  );

  return memorizedValue;
};
