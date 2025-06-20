import numpy as np
import os, bcrypt
from supabase import create_client, Client
url: str = "https://chgwejcsshkinikmlpbv.supabase.co"
key: str = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNoZ3dlamNzc2hraW5pa21scGJ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDk3MzMzNTMsImV4cCI6MjA2NTMwOTM1M30.YDD7cJRMqf5gpJjk0pbP9yY0bk5M87WsigpflOswRsE"
supabase: Client = create_client(url, key)
from datetime import date
from prediction import classify_tweet
import nltk
nltk.download('punkt_tab')

userInfo = {}

def Page():
    print("*******************************************************************")
    print("|                                                                 |")   
    print("|                 L E P A K   S P A C E                           |")
    print("|                                                                 |")  
    print("*******************************************************************") 


def mainP():
    Page()
    print("\n")
    print("WELCOME TO LEPAK SPACE ^_^")
    print("1.Log In")
    print("2.Sign Up")
    print("3.Close Application")



def signUp():
    Page()
    print("REGISTER YOUR ACCOUNT")

    username = input('Enter your unique username:')

    check_response = supabase.table("user").select("username").eq("username", username).execute()

    if check_response.data:
        print(f"\n The username '{username}' is already taken. Please choose a different one.")
        os.system('cls' if os.name == 'nt' else 'clear')
        return signUp()
    else:
        password = input('Enter your password:')
        email = input('Enter your email:')

        # Hash the password
        hashed_password = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

        # Store the hashed password
        response = (
            supabase.table("user")
            .insert({"username": username, "email": email, "password": hashed_password})
            .execute()
        )
        print("\n")

def logIn():
    Page()
    print("LOGIN TIME ^_*")

    username = input('Enter your username:')
    password = input('Enter your password:')


    # Get stored user
    response = (
        supabase.table("user")
        .select("*")
        .eq("username", username)
        .execute()
    )

    user_data = response.data

    if not user_data:
        print("Invalid username or password.")
        exit()

    stored_hashed_pw = user_data[0]['password']

    # Verify password
    if bcrypt.checkpw(password.encode('utf-8'), stored_hashed_pw.encode('utf-8')):
        global userInfo 
        userInfo = user_data[0]
        print(f"\nWelcome, {username}!")
        os.system('cls' if os.name == 'nt' else 'clear')
    else:
        print("Invalid username or password.")
        exit()


def menuList():
    while True:
        Page()
        print("Feature List:")
        print("1. View Profile")
        print("2. Search people")
        print("3. Trending topic")
        print("4. Post tweet")
        print("5. Logout")

        try:
            choice = int(input("Enter your choice: "))

            if choice == 1:
                viewProfile()
            elif choice == 2:
                searchPeople()
            elif choice == 3:
                viewTrend()
            elif choice == 4:
                postTweet()
            elif choice == 5:
                print("Logging out...")
                break
            else:
                print("Invalid choice. Please try again.")
                input("Press Enter to continue...")
        except ValueError:
            print("Invalid input. Please enter a number.")
            input("Press Enter to continue...")
            
def viewProfile():
    while True:
        Page()
        print(f"PROFILE: {userInfo['username']}")
        print("1. View Followers")
        print("2. View Following")
        print("3. Back to Menu")

        try:
            choice = int(input("Enter your choice: "))
            
            if choice == 1:
                viewFollowers()
            elif choice == 2:
                viewFollowing()
            elif choice == 3:
                break
            else:
                print("Invalid choice. Please try again.")
                input("Press Enter to continue...")
        except ValueError:
            print("Invalid input. Please enter a number.")
            input("Press Enter to continue...")


def viewFollowers():
    Page()
    print(f"FOLLOWERS OF {userInfo['username']}")
    print("-" * 30)
    
    # Get followers (people who follow current_user)
    response = (
        supabase.table("user_relation")
        .select("*")
        .eq("user_id", userInfo['user_id'])
        .eq('status', 'active')
        .execute()
    )
    
    followers = response.data
    
    if not followers:
        print("You have no followers yet.")
    else:
        print(f"You have {len(followers)} follower(s):")
        follower_ids = [follower['follower_id'] for follower in followers]
        response = (
            supabase.table("user")
            .select("*")
            .in_("user_id", follower_ids)
            .execute()
        )
        followerInfo = response.data

        for i, follower in enumerate(followerInfo, 1):
            print(f"{i}. {follower['username']}")
    
    input("\nPress Enter to go back...")

def viewFollowing():
    while True:
        Page()
        print(f"FOLLOWING BY {userInfo['username']}")
        print("-" * 30)
        
        # Get following (people current_user follows)
        response = (
            supabase.table("user_relation")
            .select("*")
            .eq("follower_id", userInfo['user_id'])
            .eq('status', "active")
            .execute()
        )
        
        following = response.data
        
        if not following:
            print("You are not following anyone yet.")
            input("\nPress Enter to go back...")
            break
        else:
            print(f"You are following {len(following)} person(s):")
            following_ids = [follow['user_id'] for follow in following]
            response = (
                supabase.table("user")
                .select("*")
                .in_("user_id", following_ids)
                .execute()
            )
            followingInfo = response.data

            for i, follow in enumerate(followingInfo, 1):
                print(f"{i}. {follow['username']}")
            
            print(f"\n{len(followingInfo) + 1}. Back to Profile")
            
            try:
                choice = int(input("\nEnter number to unfollow (or go back): "))
                
                if choice == len(followingInfo) + 1:
                    break
                elif 1 <= choice <= len(followingInfo):
                    user_to_unfollow = followingInfo[choice - 1]
                    unfollowUser(user_to_unfollow)
                else:
                    print("Invalid choice. Please try again.")
                    input("Press Enter to continue...")
            except ValueError:
                print("Invalid input. Please enter a number.")
                input("Press Enter to continue...")

def unfollowUser(user_to_unfollow):
    try:
        # Remove the follow relationship
        response = (
            supabase.table("user_relation")
            .delete()
            .eq("follower_id", userInfo['user_id'])
            .eq("user_id", user_to_unfollow['user_id'])
            .execute()
        )
        
        print(f"\nSuccessfully unfollowed {user_to_unfollow['username']}!")
        input("Press Enter to continue...")
        
    except Exception as e:
        print(f"Error unfollowing user: {e}")
        input("Press Enter to continue...")

# def searchPeople():
#     while True:
#         Page()
#         print("SEARCH PEOPLE")
#         print("-" * 20)
        
#         search_username = input("Enter username to search (or 'back' to return to menu): ").strip()
        
#         if search_username.lower() == 'back':
#             break
        
#         if search_username == userInfo['username']:
#             print("You cannot search for yourself!")
#             input("Press Enter to continue...")
#             continue
        
#         # Search for the user
#         response = (
#             supabase.table("user")
#             .select("*")
#             .eq("username", search_username)
#             .eq("status", userInfo['status'])
#             .execute()
#         )
        
#         user_data = response.data
        
#         if not user_data:
#             print(f"\nUser '{search_username}' not found.")
#             print("1. Search again")
#             print("2. Back to menu")
            
#             try:
#                 choice = int(input("Enter your choice: "))
#                 if choice == 1:
#                     continue
#                 elif choice == 2:
#                     break
#                 else:
#                     print("Invalid choice.")
#                     input("Press Enter to continue...")
#             except ValueError:
#                 print("Invalid input.")
#                 input("Press Enter to continue...")
#         else:
#             # User found
#             found_user = user_data[0]
#             print(f"\nUser found!")
#             print(f"Username: {found_user['username']}")
#             print(f"Email: {found_user['email']}")
            
#             # Check if already following
#             follow_check = (
#                 supabase.table("user_relation")
#                 .select("*")
#                 .eq("user_id", found_user['user_id'])
#                 .eq("follower_id", userInfo['user_id'])
#                 .execute()
#             )
            
#             is_following = bool(follow_check.data)
            
#             print("\nOptions:")
#             if is_following:
#                 print("1. Unfollow")
#             else:
#                 print("1. Follow")
#             print("2. Search another person")
#             print("3. Back to menu")
            
#             try:
#                 choice = int(input("Enter your choice: "))
                
#                 if choice == 1:
#                     if is_following:
#                         unfollowUser(found_user)
#                     else:
#                         followUser(found_user)
#                 elif choice == 2:
#                     continue
#                 elif choice == 3:
#                     break
#                 else:
#                     print("Invalid choice.")
#                     input("Press Enter to continue...")
#             except ValueError:
#                 print("Invalid input.")
#                 input("Press Enter to continue...")

def searchPeople():
    while True:
        Page()
        print("SEARCH PEOPLE")
        print("-" * 20)
        
        search_username = input("Enter username to search (or 'back' to return to menu): ").strip()
        
        if search_username.lower() == 'back':
            break
        
        if search_username == userInfo['username']:
            print("You cannot search for yourself!")
            input("Press Enter to continue...")
            continue
        
        # Search for the user with status matching current user
        response = (
            supabase.table("user")
            .select("*")
            .eq("username", search_username)
            .eq("status", userInfo['status'])  # Only find users with matching status
            .execute()
        )
        
        user_data = response.data
        
        if not user_data:
            print(f"\nUser '{search_username}' not found or status mismatch.")
            print("1. Search again")
            print("2. Back to menu")
            
            try:
                choice = int(input("Enter your choice: "))
                if choice == 1:
                    continue
                elif choice == 2:
                    break
                else:
                    print("Invalid choice.")
                    input("Press Enter to continue...")
            except ValueError:
                print("Invalid input.")
                input("Press Enter to continue...")
        else:
            # User found with matching status
            found_user = user_data[0]
            print(f"\nUser found!")
            print(f"Username: {found_user['username']}")
            print(f"Email: {found_user['email']}")
            print(f"Status: {found_user['status']}")
            
            # Check if already following
            follow_check = (
                supabase.table("user_relation")
                .select("*")
                .eq("user_id", found_user['user_id'])
                .eq("follower_id", userInfo['user_id'])
                .execute()
            )
            
            is_following = bool(follow_check.data)
            
            print("\nOptions:")
            if is_following:
                print("1. Unfollow")
            else:
                print("1. Follow")
            print("2. Search another person")
            print("3. Back to menu")
            
            try:
                choice = int(input("Enter your choice: "))
                
                if choice == 1:
                    if is_following:
                        unfollowUser(found_user)
                    else:
                        followUser(found_user)
                elif choice == 2:
                    continue
                elif choice == 3:
                    break
                else:
                    print("Invalid choice.")
                    input("Press Enter to continue...")
            except ValueError:
                print("Invalid input.")
                input("Press Enter to continue...")
                
def followUser(user_to_follow):
    try:
        # Add follow relationship
        response = (
            supabase.table("user_relation")
            .insert({
                "user_id": user_to_follow['user_id'],
                "follower_id": userInfo['user_id'],
            })
            .execute()
        )
        
        print(f"\nSuccessfully followed {user_to_follow['username']}!")
        input("Press Enter to continue...")
        
    except Exception as e:
        print(f"Error following user: {e}")
        input("Press Enter to continue...")

# def postTweet(refer_post=False):
#     while True:
#         Page()

#         if not refer_post:
#             print("POST TWEET")
#             print("-" * 30)

#             content = input("What's happening (or 'back' to return to menu): ").strip()
            
#             if content.lower() == 'back':
#                 break

#             response = (
#                 supabase.table("post")
#                 .insert({"content":content, "user_id": userInfo['user_id']})
#                 .execute()
#             )

#             if response.data:
#                 print("\nSuccessfully post a tweet!")
#             else:
#                 print("\nSorry! Post tweet failed.")

#         else:
#             print("POST COMMENT")
#             print("-" * 30)

#             content = input("Your comment (or 'back' to return to menu): ").strip()

#             if content.lower() == 'back':
#                 break

#             response = (
#                 supabase.table("post")
#                 .insert({"content":content, "user_id": userInfo['user_id'], "comment_on": refer_post['post_id']})
#                 .execute()
#             )

#             if response.data:
#                 print("\nSuccessfully post a comment!")
#             else:
#                 print("\nSorry! Post comment failed.")
def postTweet(refer_post=False):
    while True:
        Page()

        if not refer_post:
            print("POST TWEET")
            print("-" * 30)

            content = input("What's happening (or 'back' to return to menu): ").strip()
            
            if content.lower() == 'back':
                break

            category = classify_tweet(content)
            response = supabase.table("post").insert({
                "content": content,
                "user_id": userInfo['user_id'],
                "category": category  # Will be "Normal" or "Cyberbullying"
            }).execute()
            if response.data:

                print("Successfully posted a tweet!")
                input("Press Enter to continue...")
                break
            else:
                print("\nSorry! Post tweet failed.")
                input("Press Enter to continue...")

        else:
            print("POST COMMENT")
            print("-" * 30)

            content = input("Your comment (or 'back' to return to menu): ").strip()

            if content.lower() == 'back':
                break

            # Classify the comment before posting
            category = classify_tweet(content)
            
            response = (
                supabase.table("post")
                .insert({
                    "content": content, 
                    "user_id": userInfo['user_id'], 
                    "comment_on": refer_post['post_id'],
                    "category": category  # Will be "Normal" or "Cyberbullying"
                })
                .execute()
            )

            if response.data:
                if category == "Cyberbullying":
                    print("\n⚠️ WARNING: Your comment has been flagged as potential cyberbullying!")
                    print("Please be respectful in your comments.")
                else:
                    print("\n✅ Successfully posted a comment!")
                input("Press Enter to continue...")
                break
            else:
                print("\nSorry! Post comment failed.")
                input("Press Enter to continue...")

def viewTrend():
    while True:
        Page()
        print("TRENDING TOPICS")
        print("-" * 30)

        response = supabase.rpc("get_trending_posts").execute()

        if not response.data:
            print("Failed to load trending posts.")
            input("Press Enter to continue...")
            break

        trendPost = response.data

        for i, post in enumerate(trendPost, 1):
            print(f"{i}. {post['content']}")
        
        print(f"\n{len(trendPost) + 1}. Back to Main")

        try:
            choice = int(input("\nSelect post (or go back): "))
            
            if choice == len(trendPost) + 1:
                break
            elif 1 <= choice <= len(trendPost):
                post_to_view = trendPost[choice - 1]
                response = (
                    supabase.table('like')
                    .select('*')
                    .eq('post_id',post_to_view['post_id'])
                    .eq('user_id',userInfo['user_id'])
                    .execute()
                )

                if response.data:
                    likeStatus = True
                else:
                    likeStatus = False
                
                response = (
                    supabase.table('retweet')
                    .select('*')
                    .eq('post_id',post_to_view['post_id'])
                    .eq('user_id',userInfo['user_id'])
                    .execute()
                )

                if response.data:
                    retweetStatus = True
                else:
                    retweetStatus = False
                
                viewPost(post_to_view, retweetStatus, likeStatus)
            else:
                print("Invalid choice. Please try again.")
                input("Press Enter to continue...")
        except ValueError:
            print("Invalid input. Please enter a number.")
            input("Press Enter to continue...")

def viewPost(post_to_view, retweetStatus, likeStatus):
    while True:
        Page()
        print("TRENDING TOPIC")
        print("-" * 30)

        print(post_to_view['content'])
        print("\nComments:")

        response = (
            supabase.table('post')
            .select('*','user:user_id (*)')
            .eq('comment_on', post_to_view['post_id'])
            .execute()
        )

        if not response.data:
            print('~ No comment yet')
        else:
            comments = response.data

            for i, comment in enumerate(comments, 1):
                print(f"{comment['user']['username']} ~ {comment['content']}")

        
        if retweetStatus:
            print("\n1. Unretweet post")
        else:
            print("\n1. Retweet post")        

        if likeStatus:
            print("2. Unlike post")
        else:
            print("2. Like post")
        
        print("3. Make comment")
        print("4. Back to Menu")

        try:
            choice = int(input("\nEnter your choice: "))
            
            if choice == 1 and retweetStatus:
                engagePost('unretweet', post_to_view)
            elif choice == 1 and not retweetStatus:
                engagePost('retweet', post_to_view)
            elif choice == 2 and likeStatus:
                engagePost('unlike', post_to_view)
            elif choice == 2 and not likeStatus:
                engagePost('like', post_to_view)
            elif choice == 3:
                engagePost('comment', post_to_view)
            elif choice == 4:
                break
            else:
                print("Invalid choice.")
                input("Press Enter to continue...")
        except ValueError:
            print("Invalid input.")
            input("Press Enter to continue...")

def engagePost(action, post_to_engage):
    if(action == 'retweet'):
        response = (
            supabase.table('retweet')
            .insert({"post_id": post_to_engage['post_id'], "user_id": userInfo['user_id']})
            .execute()
        )

        if not response.data:
            print("Sorry! Retweet failed.")
            print(response)
        else:
            print("Successfully retweet post.")
    
    if(action == 'unretweet'):
        response = (
            supabase.table('retweet')
            .delete()
            .eq('user_id', userInfo['user_id'])
            .eq('post_id', post_to_engage['post_id'])
            .execute()
        )

        if not response.data:
            print("Sorry! Unretweet failed.")
            print(response)
        else:
            print("Successfully unretweet post.")


    if(action == 'like'):
        response = (
            supabase.table('like')
            .insert({"post_id": post_to_engage['post_id'], "user_id": userInfo['user_id']})
            .execute()
        )

        if not response.data:
            print("Sorry! Like failed.")
            print(response)
        else:
            print("Successfully like post.")

    if(action == 'unlike'):
        response = (
            supabase.table('like')
            .delete()
            .eq('user_id', userInfo['user_id'])
            .eq('post_id', post_to_engage['post_id'])
            .execute()
        )

        if not response.data:
            print("Sorry! Unlike failed.")
            print(response)
        else:
            print("Successfully unlike post.")

    if(action == 'comment'):
        postTweet(post_to_engage)

    viewTrend()



# def feedback():
#     lines = []
#     print("************************************")
#     print("FEEDBACK SECTION")
#     ans = input("Do you satisfied with the service/system in this Kopitiam?(Yes/No) : ")
#     if ans == 'Yes':
#         print("Thank you. We are happy to hear from you :)")
#         exit()
#     elif ans == 'No':
#         print("Select platform to submit feedback: \n 1.Using this system \n 2.Email \n")
#         ir = int(input("Enter option: "))
#         if ir == 1:
#             today = date.today()
#             lines.append(str(today))
#             name = input("Name: ")
#             lines.append(name)
#             comp = input("Can you tell us what are the things you dislike the most: ")
#             lines.append(comp)

#             with open('feedback.txt', 'w') as f:
#                 for line in lines:
#                     f.write(line)
#                     f.write('  ')

#             print("Thank you for your feedback. We re trying to improve next time.")

#         elif ir == 2:
#             print("*REMINDER: To use this option you are require to activate the two step verification first. Thank you :)")
#             import smtplib
#             import ssl
#             from email.message import EmailMessage

#             # Define email sender and receiver
#             send = str(input("Enter email:"))
#             password = str(input("Enter password: "))
#             email_sender = send
#             email_password = password
#             email_receiver = 'amohdyasin2015@gmail.com'

#             ans = input("Feedback: ")
#             # Set the subject and body of the email
#             subject = 'Feedback'
#             body = ans

#             em = EmailMessage()
#             em['From'] = email_sender
#             em['To'] = email_receiver
#             em['Subject'] = subject
#             em.set_content(body)

#             # Add SSL (layer of security)
#             context = ssl.create_default_context()

#             # Log in and send the email
#             with smtplib.SMTP_SSL('smtp.gmail.com', 465, context=context) as smtp:
#                 smtp.login(email_sender, email_password)
#                 smtp.sendmail(email_sender, email_receiver, em.as_string())
#             print("Thank you for your feedback. We are trying to improve next time.")

#         else:
#             print("Invalid")
#             feedback()
#             exit()

#     else:
#         print("Invalid")
#         feedback()
#         exit()

# def bill(t):
#     billed = []
#     f = "BILL DETAILS"
#     billed.append(f)
#     a = "\n******************************\n\n"
#     billed.append(a)
#     w = "Date:"
#     billed.append(w)
#     today = date.today()
#     billed.append(str(today))
#     d = str("\n\nTotal price: RM" + str(t))
#     #g = "Total price: ", q
#     billed.append(d)
#     i = "\n\nPlease pay at the counter.Thank You :)"
#     billed.append(i)
#     with open('bill.txt', 'w') as f:
#         for line in billed:
#             f.write(line)
#             f.write('  ')


# def menu(a):
#     global Sum
#     print("*******************************************************")
#     print("ADD TO CART")
#     print("\nHere is the Menu List")
#     print("Menu                         Price(RM)")

#     for r in food:
#         for c in r:
#             print(c, end="          ")



#     order = int(input("\nEnter Order ID:"))
#     cart.append(order)
#     if order not in [1, 2, 3,4,5]:
#         print("Invalid")
#         exit()


#     Quantity = int(input("\nEnter Quantity:"))
#     cart.append(Quantity)
#     SRequest = input("\nEnter Special Request:")

#     price = Quantity * food[order - 1][1]
#     cart.append(price)
#     cart.append(SRequest)
#     Sum = Sum + price
#     gfg = np.array(cart)
#     print("*****************************************")
#     print("SUMMARY ORDER")
#     print("Order ID         Quantity        Price")


#     if a > 1:
#         b = np.reshape(gfg,(a,4), order='C')
#         #print(b)
#         result = [row[:3] for row in b]

#         #harga = [row[]]
#     #sum(order,Quantity,SRequest)
#     #add()
#         #print("WELCOME TO KOPITIAM CAFE!")
#         #print("Order ID         Quantity        Price")
#         for i in result:
#             for j in i:
#                 print(j,end="                 ")
#             print("\n")
#         print("Here is the total price: ", Sum)
#         bill(Sum)


#     else:
#        print(order,"               ",Quantity, "           ", price)
#        print("Here is the total price: ",price)
#        bill(price)




# def add():
#     global a
#     a = a + 1
#     menu(a)
#     choice = input("Do you want to continue add? (Yes/No):")
#     while choice != "No":
#         add()

#         break



if __name__ == '__main__':


   mainP()
   while True:
       action = int(input("Input user:"))
       if action not in [1,2,3]:
           print("Invalid")
           
           continue

       if action == 1:
           logIn()
           menuList()
           exit()



       elif action == 2:
           signUp()
           print("Thank you for sign up")
           exit()

       elif action == 3:
           exit()
