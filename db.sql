-- Create User table
CREATE TABLE "User" (
    "Username" VARCHAR(50) PRIMARY KEY,
    "Email" VARCHAR(100) UNIQUE NOT NULL,
    "Password" VARCHAR(255) NOT NULL,
    "Follower" INTEGER DEFAULT 0,
    "Following" INTEGER DEFAULT 0,
    "RetweetRepost" INTEGER DEFAULT 0
);

-- Create Friend table (for follow relationships)
CREATE TABLE "Friend" (
    "Username" VARCHAR(50),
    "UserFriendID" VARCHAR(50),
    "RetweetRepost" INTEGER DEFAULT 0,
    PRIMARY KEY ("Username", "UserFriendID"),
    FOREIGN KEY ("Username") REFERENCES "User"("Username")
);

-- Create Post table
CREATE TABLE "Post" (
    "Post_ID" SERIAL PRIMARY KEY,
    "Content" TEXT NOT NULL,
    "Username" VARCHAR(50) NOT NULL,
    "OtherID" INTEGER DEFAULT NULL,
    FOREIGN KEY ("Username") REFERENCES "User"("Username")
);

-- Create Comment table
CREATE TABLE "Comment" (
    "ComID" SERIAL PRIMARY KEY,
    "Content" TEXT NOT NULL,
    "PostID" INTEGER NOT NULL,
    "UserID" VARCHAR(50) NOT NULL,
    FOREIGN KEY ("PostID") REFERENCES "Post"("Post_ID"),
    FOREIGN KEY ("UserID") REFERENCES "User"("Username")
);

-- Create Like table
CREATE TABLE "Like" (
    "LikeID" SERIAL PRIMARY KEY,
    "Post_ID" INTEGER NOT NULL,
    "UserID" VARCHAR(50) NOT NULL,
    FOREIGN KEY ("Post_ID") REFERENCES "Post"("Post_ID"),
    FOREIGN KEY ("UserID") REFERENCES "User"("Username")
);