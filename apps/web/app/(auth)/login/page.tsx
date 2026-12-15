import React from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent,CardFooter} from '@/components/ui/card'
import GoogleIcon from '@/components/icons/google'
import Image from 'next/image'
import logo from "../../icon.png";



const page = () => {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen">
            <Card className="py-5 px-2 max-w-md rounded-lg shadow-lg flex flex-col items-center justify-center">
                <CardContent className="flex flex-col items-center justify-center gap-2">
                    <Image src={logo} alt="Logo" width={50} height={50}  />
                    <h1 className="text-2xl font-bold">Welcome To CodersGpt</h1>
                    <h4>Please signin to continue</h4>
                </CardContent>
                <CardAction className="w-full flex justify-center">
                    <Button variant="outline" className="flex items-center gap-2">
                        <GoogleIcon />
                        Sign in with Google
                    </Button>
                </CardAction>
                <CardFooter className="w-full ">
                    <p className="text-sm text-gray-500 text-center">
                        By signing in, you agree to our Terms of Service and Privacy Policy.
                    </p>
                </CardFooter>
            </Card>
        </div>
    )
}

export default page




