import { create } from "zustand";

interface State {
  state: number;
  setState: (state: number) => void;
}
const useActionBarStore = create<State>((set) => ({
  state: 1,
  setState: (state) => set({ state }),
}));

export default useActionBarStore;
