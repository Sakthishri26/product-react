import MasterPage from "../../components/MasterPage";
import {
  useCategories,
  useCreateCategory,
  useUpdateCategory,
  useSetCategoryActive,
  useDeleteCategory,
} from "../../hooks/useCategories";

const config = {
  title: "Categories",
  singular: "category",
  fields: [
    { name: "name", label: "Name", required: true },
    { name: "description", label: "Description" },
  ],
  tableFields: [{ name: "name", label: "Name" }],
  hooks: {
    useList: useCategories,
    useCreate: useCreateCategory,
    useUpdate: useUpdateCategory,
    useSetActive: useSetCategoryActive,
    useDelete: useDeleteCategory,
  },
};

function Categories() {
  return <MasterPage config={config} />;
}

export default Categories;
