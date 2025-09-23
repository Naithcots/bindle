export const DRAWER_ID = "app-drawer";

export const toggleAppDrawer = () => {
  const checkbox = document.getElementById(DRAWER_ID) as HTMLInputElement;
  checkbox.checked = !checkbox.checked;
};
