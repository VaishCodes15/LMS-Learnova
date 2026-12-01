import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  return (
    <div className="flex flex-col items-center justify-center px-4 py-24 text-center">
      <p className="text-7xl font-bold text-primary">404</p>
      <h1 className="mt-4 text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 max-w-md text-muted-foreground">
        The page you are looking for does not exist or has been moved.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to="/">
          <Button className="cursor-pointer bg-primary text-primary-foreground hover:bg-primary/90">
            Go to Home
          </Button>
        </Link>
        <Link to="/course/search?query=">
          <Button variant="outline" className="cursor-pointer">
            Browse courses
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
