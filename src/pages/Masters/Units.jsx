import MasterPage from "../../components/MasterPage";
import {
  useUnits,
  useCreateUnit,
  useUpdateUnit,
  useSetUnitActive,
  useDeleteUnit,
} from "../../hooks/useUnits";

const config = {
  title: "Units",
  singular: "unit",
  fields: [
    { name: "name", label: "Name", required: true },
    { name: "code", label: "Code", required: true },
  ],
  hooks: {
    useList: useUnits,
    useCreate: useCreateUnit,
    useUpdate: useUpdateUnit,
    useSetActive: useSetUnitActive,
    useDelete: useDeleteUnit,
  },
};

function Units() {
  return <MasterPage config={config} />;
}

export default Units;
