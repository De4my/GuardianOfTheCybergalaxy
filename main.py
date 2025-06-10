import numpy as np
import os, bcrypt
from supabase import create_client, Client
url: str = "https://accispquwzkovjfxiajk.supabase.co"
key: str = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFjY2lzcHF1d3prb3ZqZnhpYWprIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg2NDMxMjcsImV4cCI6MjA2NDIxOTEyN30.i9c3iyeuiKbo9HIgmrm5Tsz4YhGyU2XnRiE8N43yKPE"
supabase: Client = create_client(url, key)
from datetime import date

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

    check_response = supabase.table("User").select("Username").eq("Username", username).execute()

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
            supabase.table("User")
            .insert({"Username": username, "Email": email, "Password": hashed_password})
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
        supabase.table("User")
        .select("Password")
        .eq("Username", username)
        .execute()
    )

    user_data = response.data

    if not user_data:
        print("Invalid username or password.")
        return

    stored_hashed_pw = user_data[0]['Password']

    # Verify password
    if bcrypt.checkpw(password.encode('utf-8'), stored_hashed_pw.encode('utf-8')):
        print(f"\nWelcome, {username}!")
        os.system('cls' if os.name == 'nt' else 'clear')
    else:
        print("Invalid username or password.")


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
                print("Trending topic feature coming soon!")
                input("Press Enter to continue...")
            elif choice == 4:
                print("Post tweet feature coming soon!")
                input("Press Enter to continue...")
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
        print(f"PROFILE: {"Username"}")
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
    print(f"FOLLOWERS OF {username}")
    print("-" * 30)
    
    # Get followers (people who follow current_user)
    response = (
        supabase.table("Friend")
        .select("Username")
        .eq("UserFriendID", username)
        .execute()
    )
    
    followers = response.data
    
    if not followers:
        print("You have no followers yet.")
    else:
        print(f"You have {len(followers)} follower(s):")
        for i, follower in enumerate(followers, 1):
            print(f"{i}. {follower['Username']}")
    
    input("\nPress Enter to go back...")

def viewFollowing():
    while True:
        Page()
        print(f"FOLLOWING BY {username}")
        print("-" * 30)
        
        # Get following (people current_user follows)
        response = (
            supabase.table("Friend")
            .select("UserFriendID")
            .eq("Username", username)
            .execute()
        )
        
        following = response.data
        
        if not following:
            print("You are not following anyone yet.")
            input("\nPress Enter to go back...")
            break
        else:
            print(f"You are following {len(following)} person(s):")
            for i, follow in enumerate(following, 1):
                print(f"{i}. {follow['UserFriendID']}")
            
            print(f"\n{len(following) + 1}. Back to Profile")
            
            try:
                choice = int(input("\nEnter number to unfollow (or go back): "))
                
                if choice == len(following) + 1:
                    break
                elif 1 <= choice <= len(following):
                    user_to_unfollow = following[choice - 1]['UserFriendID']
                    unfollowUser(user_to_unfollow)
                else:
                    print("Invalid choice. Please try again.")
                    input("Press Enter to continue...")
            except ValueError:
                print("Invalid input. Please enter a number.")
                input("Press Enter to continue...")

def unfollowUser(username_to_unfollow):
    try:
        # Remove the follow relationship
        response = (
            supabase.table("Friend")
            .delete()
            .eq("Username", current_user)
            .eq("UserFriendID", username_to_unfollow)
            .execute()
        )
        
        print(f"\nSuccessfully unfollowed {username_to_unfollow}!")
        input("Press Enter to continue...")
        
    except Exception as e:
        print(f"Error unfollowing user: {e}")
        input("Press Enter to continue...")

def searchPeople():
    while True:
        Page()
        print("SEARCH PEOPLE")
        print("-" * 20)
        
        search_username = input("Enter username to search (or 'back' to return to menu): ").strip()
        
        if search_username.lower() == 'back':
            break
        
        if search_username == username:
            print("You cannot search for yourself!")
            input("Press Enter to continue...")
            continue
        
        # Search for the user
        response = (
            supabase.table("User")
            .select("Username, Email")
            .eq("Username", search_username)
            .execute()
        )
        
        user_data = response.data
        
        if not user_data:
            print(f"\nUser '{search_username}' not found.")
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
            # User found
            found_user = user_data[0]
            print(f"\nUser found!")
            print(f"Username: {found_user['Username']}")
            print(f"Email: {found_user['Email']}")
            
            # Check if already following
            follow_check = (
                supabase.table("Friend")
                .select("*")
                .eq("Username", username)
                .eq("UserFriendID", search_username)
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
                        unfollowUser(search_username)
                    else:
                        followUser(search_username)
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

def followUser(username_to_follow):
    try:
        # Add follow relationship
        response = (
            supabase.table("Friend")
            .insert({
                "Username": username,
                "UserFriendID": username_to_follow,
                "RetweetRepost": 0
            })
            .execute()
        )
        
        print(f"\nSuccessfully followed {username_to_follow}!")
        input("Press Enter to continue...")
        
    except Exception as e:
        print(f"Error following user: {e}")
        input("Press Enter to continue...")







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
