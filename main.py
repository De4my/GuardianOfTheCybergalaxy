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
    Page()
    print("Feature List:")
    print("1. View Profile")
    print("2. Search people")
    print("3. Trending topic")
    print("4. Post tweet")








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