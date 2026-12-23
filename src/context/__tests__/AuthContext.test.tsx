import { jest, expect, it, beforeEach } from "@jest/globals";
import { supabase } from "@/lib/supabase/client";
import { AuthProvider, useAuth } from "../AuthContext";
import { renderHook, waitFor, act } from "@testing-library/react-native";
import type { Database } from "@/lib/supabase/database.types";
import type { Session } from "@supabase/supabase-js";
import { PostgrestError } from "@supabase/supabase-js";

jest.mock("@/lib/supabase/client", () => ({
  supabase: {
    auth: {
      getSession: jest.fn(),
      getUser: jest.fn(),
      signOut: jest.fn(),
    },
    from: jest.fn(),
  },
}));

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

type ProfileResponse =
  | {
      data: ProfileRow;
      error: null;
    }
  | {
      data: null;
      error: PostgrestError;
    }
  | {
      data: null;
      error: null;
    };

const createMockProfileQuery = () => ({
  select: jest.fn().mockReturnThis(),
  update: jest.fn().mockReturnThis(),
  eq: jest.fn().mockReturnThis(),
  single: jest.fn<() => Promise<ProfileResponse>>(),
});

const mockProfile: ProfileRow = {
  bio: "testing bio :)",
  created_at: "2026-12-01 20:53:46.939022+00",
  id: "69ba723b-cad5-4a70-bf7e-9c391d646ea1",
  name: "mockuser",
  onboarding_completed: true,
  profile_image_url: "https://example.com/profile.jpg",
  username: "mockuser01",
};

//mocked auth session
const mockSession: Session = {
  access_token: "mock-access-token",
  refresh_token: "mock-refresh-token",
  expires_in: 3600,
  token_type: "bearer",
  user: {
    id: mockProfile.id,
    aud: "authenticated",
    role: "authenticated",
    email: "mockuser@example.com",
    app_metadata: {
      provider: "email",
      providers: ["email"],
    },
    user_metadata: {},
    created_at: "2026-12-01T20:53:46.000Z",
  },
};

beforeEach(() => {
  jest.resetAllMocks();
});

const setupAuthenticatedUser = async () => {
  //mocks the supabase chained query
  const mockProfileQuery = createMockProfileQuery();
  //mocked result at end of query
  const mockedResult: ProfileResponse = {
    data: mockProfile,
    error: null,
  };
  //setup mocked query to resolve value mockedResult
  mockProfileQuery.single.mockResolvedValue(mockedResult);

  //mocked "from" portion of query
  const mockFrom = jest.mocked(supabase.from);
  mockFrom.mockReturnValue(mockProfileQuery);

  //mock get session
  const mockGetSession = jest.mocked(supabase.auth.getSession);

  mockGetSession.mockResolvedValue({
    data: {
      session: mockSession,
    },
    error: null,
  });

  //mock get user
  const mockGetUser = jest.mocked(supabase.auth.getUser);

  mockGetUser.mockResolvedValue({
    data: {
      user: mockSession.user,
    },
    error: null,
  });

  const { result } = await renderHook(() => useAuth(), {
    wrapper: AuthProvider,
  });

  await waitFor(() => {
    expect(result.current.isLoading).toBe(false);
  });

  return {
    result,
    mockProfileQuery,
    mockFrom,
    mockGetSession,
    mockGetUser,
  };
};

it("initializes with an authenticated session", async () => {
  const { result, mockProfileQuery, mockFrom, mockGetSession, mockGetUser } =
    await setupAuthenticatedUser();
  const expectedUser = {
    id: mockSession.user.id,
    name: mockProfile.name,
    email: mockSession.user.email,
    username: mockProfile.username,
    profileImage: mockProfile.profile_image_url,
    onboardingCompleted: mockProfile.onboarding_completed,
    bio: mockProfile.bio,
  };

  //expect authcontext to correctly set the user using mocked supabase session and mocked profile
  expect(result.current.user).toEqual(expectedUser);

  //expect each of the following methods to have been called once and with the proper arguments
  expect(mockGetSession).toHaveBeenCalledTimes(1);
  expect(mockGetSession).toHaveBeenCalledWith();

  expect(mockFrom).toHaveBeenCalledTimes(1);
  expect(mockFrom).toHaveBeenCalledWith("profiles");

  expect(mockProfileQuery.select).toHaveBeenCalledTimes(1);
  expect(mockProfileQuery.select).toHaveBeenCalledWith("*");

  expect(mockProfileQuery.eq).toHaveBeenCalledTimes(1);
  expect(mockProfileQuery.eq).toHaveBeenCalledWith("id", mockProfile.id);

  expect(mockProfileQuery.single).toHaveBeenCalledTimes(1);
  expect(mockProfileQuery.single).toHaveBeenCalledWith();

  expect(mockGetUser).toHaveBeenCalledTimes(1);
  expect(mockGetUser).toHaveBeenCalledWith();
});

it("updates the authenticated user after a successful profile update", async () => {
  const { result, mockProfileQuery, mockFrom, mockGetSession, mockGetUser } =
    await setupAuthenticatedUser();

  expect(result.current.user).not.toBeNull();

  jest.clearAllMocks();
  const updatedProfile: ProfileRow = {
    ...mockProfile,
    name: "Updated User",
    bio: "Updated bio",
  };
  mockProfileQuery.single.mockResolvedValue({
    data: updatedProfile,
    error: null,
  });
  await act(async () => {
    await result.current.updateUser({
      name: "Updated User",
      bio: "Updated bio",
    });
  });

  const expectedUser = {
    id: mockSession.user.id,
    name: updatedProfile.name,
    email: mockSession.user.email,
    username: mockProfile.username,
    profileImage: mockProfile.profile_image_url,
    onboardingCompleted: mockProfile.onboarding_completed,
    bio: updatedProfile.bio,
  };

  expect(result.current.user).toEqual(expectedUser);

  expect(mockFrom).toHaveBeenCalledTimes(1);
  expect(mockFrom).toHaveBeenCalledWith("profiles");

  expect(mockProfileQuery.update).toHaveBeenCalledTimes(1);
  expect(mockProfileQuery.update).toHaveBeenCalledWith({
    name: "Updated User",
    bio: "Updated bio",
  });

  expect(mockProfileQuery.eq).toHaveBeenCalledTimes(1);
  expect(mockProfileQuery.eq).toHaveBeenCalledWith("id", mockProfile.id);

  expect(mockProfileQuery.select).toHaveBeenCalledTimes(1);
  expect(mockProfileQuery.select).toHaveBeenCalledWith();

  expect(mockProfileQuery.single).toHaveBeenCalledTimes(1);
  expect(mockProfileQuery.single).toHaveBeenCalledWith();

  expect(mockGetSession).toHaveBeenCalledTimes(0);

  expect(mockGetUser).toHaveBeenCalledTimes(0);
});

it("initializes without an authenticated session", async () => {
  const mockGetSession = jest.mocked(supabase.auth.getSession);
  mockGetSession.mockResolvedValue({
    data: {
      session: null,
    },
    error: null,
  });
  const { result } = await renderHook(() => useAuth(), {
    wrapper: AuthProvider,
  });
  await waitFor(() => {
    expect(result.current.isLoading).toBe(false);
  });
  expect(result.current.user).toBeNull();
  expect(mockGetSession).toHaveBeenCalledTimes(1);
  expect(supabase.from).not.toHaveBeenCalled();
});

it("propagates database errors and preserves user state when a profile update fails", async () => {
  const { result, mockProfileQuery, mockFrom, mockGetSession, mockGetUser } =
    await setupAuthenticatedUser();

  const previousUser = {
    id: mockSession.user.id,
    name: mockProfile.name,
    email: mockSession.user.email,
    username: mockProfile.username,
    profileImage: mockProfile.profile_image_url,
    onboardingCompleted: mockProfile.onboarding_completed,
    bio: mockProfile.bio,
  };

  expect(result.current.user).toEqual(previousUser);

  jest.clearAllMocks();

  const mockError = new PostgrestError({
    code: "23505",
    message: "duplicate key value violates unique constraint",
    details: "Key (username)=(exisitinguser) already exists.",
    hint: "",
  });

  const mockedResponse: ProfileResponse = {
    data: null,
    error: mockError,
  };

  mockProfileQuery.single.mockResolvedValue(mockedResponse);

  await act(async () => {
    await expect(
      result.current.updateUser({
        username: "existinguser",
      }),
    ).rejects.toBe(mockError);
  });

  expect(result.current.user).toEqual(previousUser);

  expect(mockFrom).toHaveBeenCalledTimes(1);
  expect(mockFrom).toHaveBeenCalledWith("profiles");

  expect(mockProfileQuery.update).toHaveBeenCalledTimes(1);
  expect(mockProfileQuery.update).toHaveBeenCalledWith({
    username: "existinguser",
  });

  expect(mockProfileQuery.eq).toHaveBeenCalledTimes(1);
  expect(mockProfileQuery.eq).toHaveBeenCalledWith("id", mockProfile.id);

  expect(mockProfileQuery.select).toHaveBeenCalledTimes(1);
  expect(mockProfileQuery.select).toHaveBeenCalledWith();

  expect(mockProfileQuery.single).toHaveBeenCalledTimes(1);
  expect(mockProfileQuery.single).toHaveBeenCalledWith();

  expect(mockGetSession).toHaveBeenCalledTimes(0);

  expect(mockGetUser).toHaveBeenCalledTimes(0);
});

it("profile update query rejects and user state remains the same", async () => {
  const { result, mockProfileQuery } = await setupAuthenticatedUser();

  const previousUser = {
    id: mockSession.user.id,
    name: mockProfile.name,
    email: mockSession.user.email,
    username: mockProfile.username,
    profileImage: mockProfile.profile_image_url,
    onboardingCompleted: mockProfile.onboarding_completed,
    bio: mockProfile.bio,
  };

  expect(result.current.user).toEqual(previousUser);

  const error = new Error("Profile update failed and user state is unchanged");

  mockProfileQuery.single.mockRejectedValueOnce(error);

  await act(async () => {
    await expect(
      result.current.updateUser({
        username: "existinguser",
      }),
    ).rejects.toBe(error);
  });

  expect(result.current.user).toEqual(previousUser);
});

it("profile update query resolves without a profile row", async () => {
  const { result, mockProfileQuery } = await setupAuthenticatedUser();

  const previousUser = {
    id: mockSession.user.id,
    name: mockProfile.name,
    email: mockSession.user.email,
    username: mockProfile.username,
    profileImage: mockProfile.profile_image_url,
    onboardingCompleted: mockProfile.onboarding_completed,
    bio: mockProfile.bio,
  };

  expect(result.current.user).toEqual(previousUser);

  const mockedResult = { data: null, error: null };

  mockProfileQuery.single.mockResolvedValueOnce(mockedResult);

  await act(async () => {
    await expect(
      result.current.updateUser({
        username: "existinguser",
      }),
    ).rejects.toThrow("No updated profile data returned.");
  });

  expect(result.current.user).toEqual(previousUser);
});

it("Does not update without an authenticated user", async () => {
  const mockGetSession = jest.mocked(supabase.auth.getSession);
  mockGetSession.mockResolvedValue({
    data: {
      session: null,
    },
    error: null,
  });
  const { result } = await renderHook(() => useAuth(), {
    wrapper: AuthProvider,
  });
  await waitFor(() => {
    expect(result.current.isLoading).toBe(false);
  });

  await act(async () => {
    await expect(
      result.current.updateUser({
        username: "existinguser",
      }),
    ).rejects.toThrow("Cannot update profile without an authenticated user.");
  });

  expect(supabase.from).toHaveBeenCalledTimes(0);
});

it("explicitly clears a nullable field", async () => {
  const { result, mockProfileQuery } = await setupAuthenticatedUser();

  const previousUser = {
    id: mockSession.user.id,
    name: mockProfile.name,
    email: mockSession.user.email,
    username: mockProfile.username,
    profileImage: mockProfile.profile_image_url,
    onboardingCompleted: mockProfile.onboarding_completed,
    bio: mockProfile.bio,
  };

  expect(result.current.user).toEqual(previousUser);

  mockProfileQuery.single.mockResolvedValueOnce({
    data: { ...mockProfile, profile_image_url: null },
    error: null,
  });

  await act(async () => {
    await result.current.updateUser({
      profileImage: null,
    });
  });

  expect(mockProfileQuery.update).toHaveBeenCalledWith({
    profile_image_url: null,
  });

  expect(result.current.user?.profileImage).toBe(null);
});

it("skips updating a field set to undefined", async () => {
  const { result, mockProfileQuery } = await setupAuthenticatedUser();

  const previousUser = {
    id: mockSession.user.id,
    name: mockProfile.name,
    email: mockSession.user.email,
    username: mockProfile.username,
    profileImage: mockProfile.profile_image_url,
    onboardingCompleted: mockProfile.onboarding_completed,
    bio: mockProfile.bio,
  };

  expect(result.current.user).toEqual(previousUser);

  mockProfileQuery.single.mockResolvedValueOnce({
    data: { ...mockProfile, name: "newname" },
    error: null,
  });

  await act(async () => {
    await result.current.updateUser({
      profileImage: undefined,
      name: "newname",
    });
  });

  expect(mockProfileQuery.update.mock.lastCall?.[0]).toStrictEqual({
    name: "newname",
  });

  expect(result.current.user?.name).toBe("newname");
  expect(result.current.user?.profileImage).toBe(mockProfile.profile_image_url);
});

it("finishes a profile update after sign-out while the update is underway", async () => {
  const { result, mockProfileQuery } = await setupAuthenticatedUser();

  const previousUser = {
    id: mockSession.user.id,
    name: mockProfile.name,
    email: mockSession.user.email,
    username: mockProfile.username,
    profileImage: mockProfile.profile_image_url,
    onboardingCompleted: mockProfile.onboarding_completed,
    bio: mockProfile.bio,
  };

  expect(result.current.user).toEqual(previousUser);

  let resolveUpdate!: (response: ProfileResponse) => void;

  const pendingResponse = new Promise<ProfileResponse>((resolve) => {
    resolveUpdate = resolve;
  });

  mockProfileQuery.single.mockReturnValueOnce(pendingResponse);
  const mockSignOut = jest.mocked(supabase.auth.signOut);
  mockSignOut.mockResolvedValueOnce({ error: null });

  const updateUserPromise = result.current.updateUser({ name: "newname" });

  await act(async () => {
    await result.current.signOut();
  });

  expect(result.current.user).toBeNull();

  await act(async () => {
    resolveUpdate({ data: { ...mockProfile, name: "newname" }, error: null });
    await updateUserPromise;
  });

  expect(result.current.user).toBeNull();
});

it("preserves a newer edit over an older response", async () => {
  const { result, mockProfileQuery } = await setupAuthenticatedUser();

  const previousUser = {
    id: mockSession.user.id,
    name: mockProfile.name,
    email: mockSession.user.email,
    username: mockProfile.username,
    profileImage: mockProfile.profile_image_url,
    onboardingCompleted: mockProfile.onboarding_completed,
    bio: mockProfile.bio,
  };

  expect(result.current.user).toEqual(previousUser);

  let resolveUpdate1!: (response: ProfileResponse) => void;
  let resolveUpdate2!: (response: ProfileResponse) => void;

  const pendingResponse1 = new Promise<ProfileResponse>((resolve) => {
    resolveUpdate1 = resolve;
  });

  const pendingResponse2 = new Promise<ProfileResponse>((resolve) => {
    resolveUpdate2 = resolve;
  });

  mockProfileQuery.single.mockReturnValueOnce(pendingResponse1);
  mockProfileQuery.single.mockReturnValueOnce(pendingResponse2);

  const updateUser1 = result.current.updateUser({ name: "oldname" });
  const updateUser2 = result.current.updateUser({ name: "newname" });

  await act(async () => {
    resolveUpdate2({ data: { ...mockProfile, name: "newname" }, error: null });
    await updateUser2;
  });

  expect(result.current.user?.name).toBe("newname");

  await act(async () => {
    resolveUpdate1({ data: { ...mockProfile, name: "oldname" }, error: null });
    await updateUser1;
  });

  expect(result.current.user?.name).toBe("newname");
});
