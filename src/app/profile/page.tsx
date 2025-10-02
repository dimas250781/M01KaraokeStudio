import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function ProfilePage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
      </header>
      
      <div className="flex flex-col items-center">
        <Card className="w-full max-w-md bg-card/50">
          <CardHeader className="items-center text-center">
            <Avatar className="w-24 h-24 mb-4 border-2 border-primary">
              <AvatarImage src="https://picsum.photos/seed/profile/200" alt="User Avatar" />
              <AvatarFallback>U</AvatarFallback>
            </Avatar>
            <CardTitle className="text-2xl">KaraokeFan123</CardTitle>
            <p className="text-muted-foreground">Joined 2 weeks ago</p>
          </CardHeader>
          <CardContent className="text-center">
            <h3 className="font-semibold mb-2">My Stats</h3>
            <div className="flex justify-center gap-8 text-muted-foreground">
                <div className="flex flex-col items-center">
                    <span className="font-bold text-2xl text-foreground">15</span>
                    <span>Songs Sung</span>
                </div>
                <div className="flex flex-col items-center">
                    <span className="font-bold text-2xl text-foreground">5</span>
                    <span>Favorites</span>
                </div>
            </div>
            <div className="mt-6">
                <h3 className="font-semibold mb-3">Preferred Genres</h3>
                <div className="flex flex-wrap justify-center gap-2">
                    <Badge variant="secondary">Pop</Badge>
                    <Badge variant="secondary">Rock</Badge>
                    <Badge variant="secondary">Synthwave</Badge>
                </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
