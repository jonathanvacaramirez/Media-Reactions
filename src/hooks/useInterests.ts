import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase/client";
import { useEffect, useState } from "react";

export interface MediaCategory {
  id: number;
  name: string;
}

export const useInterests = () => {
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(false);
  const [isUserInterestsLoading, setIsUserInterestsLoading] = useState(false);
  const [mediaCategories, setMediaCategories] = useState<MediaCategory[]>([]);
  const [userInterests, setUserInterests] = useState<MediaCategory[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    fetchCategories();
    fetchUserInterests();
  }, []);

  const fetchCategories = async () => {
    if (!user) return;
    setIsCategoriesLoading(true);
    try {
      const { data: categoryData, error: fetchCategoriesError } = await supabase
        .from("media_categories")
        .select("id, name");

      if (fetchCategoriesError) {
        console.error("Error loading Categories:", fetchCategoriesError);
        throw fetchCategoriesError;
      }

      if (!categoryData || categoryData.length === 0) {
        setMediaCategories([]);
        return;
      }

      setMediaCategories(categoryData);
    } catch (error) {
      console.error("Error while fetching category names:", error);
    } finally {
      setIsCategoriesLoading(false);
    }
  };

  const fetchUserInterests = async () => {
    if (!user) return;
    setIsUserInterestsLoading(true);
    try {
      const { data: interestsData, error: fetchInterestsError } = await supabase
        .from("user_interests")
        .select("media_categories(id, name)")
        .eq("profile_id", user.id);

      if (fetchInterestsError) {
        console.error("Error loading Interests:", fetchInterestsError);
        throw fetchInterestsError;
      }

      if (!interestsData || interestsData.length === 0) {
        setUserInterests([]);
        return;
      }
      console.log(Array.isArray(interestsData?.[0]?.media_categories));

      const newInterestData = interestsData.map((mediaCategory) => ({
        id: mediaCategory.media_categories.id,
        name: mediaCategory.media_categories.name,
      }));

      setUserInterests(newInterestData);
    } catch (error) {
      console.error("Error while fetching personal interests:", error);
    } finally {
      setIsUserInterestsLoading(false);
    }
  };
};
