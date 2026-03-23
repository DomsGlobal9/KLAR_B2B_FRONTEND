export const handleStartDateChange = (
  newStartDate: string,
  currentEndDate: string,
  setStartDate: (d: string) => void,
  setEndDate: (d: string) => void
) => {
  setStartDate(newStartDate);
  if (currentEndDate && new Date(newStartDate) > new Date(currentEndDate)) {
    setEndDate(newStartDate);
  }
};
